import mammoth from "mammoth";
import {
  MAX_TEMPLATE_FILE_NAME_LENGTH,
  MAX_TEMPLATE_FILE_SIZE,
  MAX_TEMPLATE_PDF_PAGES,
  MAX_TEMPLATE_TEXT_CHARS,
  TEMPLATE_CONTENT_TYPES,
} from "@/constants/templateFiles";
import { extractPdfPages } from "@/backend/features/ai/pdf-text";

export type TemplateContentType =
  (typeof TEMPLATE_CONTENT_TYPES)[keyof typeof TEMPLATE_CONTENT_TYPES];

export type ParsedTemplate = {
  contentType: TemplateContentType;
  text: string;
  placeholders: string[];
};

const PLACEHOLDER_PATTERN = /\{\{\s*([A-Z][A-Z0-9_]{0,63})\s*\}\}/g;

export function extractTemplatePlaceholders(text: string): string[] {
  return [...new Set([...text.matchAll(PLACEHOLDER_PATTERN)].map((match) => match[1]))];
}

export async function parseTemplateFile(fileName: string, bytes: Buffer): Promise<ParsedTemplate> {
  if (!fileName.trim() || fileName.length > MAX_TEMPLATE_FILE_NAME_LENGTH) {
    throw new Error("TEMPLATE_FILE_NAME_INVALID");
  }
  if (bytes.length < 1 || bytes.length > MAX_TEMPLATE_FILE_SIZE) {
    throw new Error("TEMPLATE_FILE_SIZE_INVALID");
  }

  const extension = fileName.toLowerCase().slice(fileName.lastIndexOf("."));
  let contentType: TemplateContentType;
  let text: string;

  if (extension === ".docx") {
    if (bytes.subarray(0, 2).toString("ascii") !== "PK") {
      throw new Error("TEMPLATE_FILE_FORMAT_INVALID");
    }
    contentType = TEMPLATE_CONTENT_TYPES[".docx"];
    let extracted: Awaited<ReturnType<typeof mammoth.extractRawText>>;
    try {
      extracted = await mammoth.extractRawText({ buffer: bytes });
    } catch (error) {
      throw new Error("TEMPLATE_FILE_FORMAT_INVALID", { cause: error });
    }
    text = extracted.value;
  } else if (extension === ".pdf") {
    if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
      throw new Error("TEMPLATE_FILE_FORMAT_INVALID");
    }
    contentType = TEMPLATE_CONTENT_TYPES[".pdf"];
    let pages: Awaited<ReturnType<typeof extractPdfPages>>;
    try {
      pages = await extractPdfPages(bytes, MAX_TEMPLATE_PDF_PAGES);
    } catch (error) {
      if (error instanceof Error && error.message === "PDF_TOO_MANY_PAGES") {
        throw new Error("TEMPLATE_TOO_MANY_PAGES", { cause: error });
      }
      throw new Error("TEMPLATE_FILE_FORMAT_INVALID", { cause: error });
    }
    text = pages.map((page) => page.text).filter(Boolean).join("\n\n");
  } else if (extension === ".txt") {
    contentType = TEMPLATE_CONTENT_TYPES[".txt"];
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^\uFEFF/, "");
    } catch (error) {
      throw new Error("TEMPLATE_TEXT_ENCODING_INVALID", { cause: error });
    }
    if (text.includes("\0")) throw new Error("TEMPLATE_TEXT_ENCODING_INVALID");
  } else {
    throw new Error("TEMPLATE_FILE_TYPE_UNSUPPORTED");
  }

  const normalizedText = text.replace(/\r\n?/g, "\n").trim();
  if (!normalizedText) throw new Error("TEMPLATE_TEXT_EMPTY");
  if (normalizedText.length > MAX_TEMPLATE_TEXT_CHARS) {
    throw new Error("TEMPLATE_TEXT_TOO_LONG");
  }

  const placeholders = extractTemplatePlaceholders(normalizedText);
  if (placeholders.length === 0) throw new Error("TEMPLATE_PLACEHOLDERS_REQUIRED");

  return { contentType, text: normalizedText, placeholders };
}
