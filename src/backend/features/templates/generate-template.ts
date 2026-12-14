import { Document, HeadingLevel, Packer, Paragraph } from "docx";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { extractTemplatePlaceholders } from "./template-file";

const DOCX_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function templateValues(text: string, values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    extractTemplatePlaceholders(text).map((placeholder) => [
      placeholder,
      values[placeholder]?.trim() || `{{${placeholder}}}`,
    ]),
  );
}

function replaceTextMarkers(text: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((result, [placeholder, value]) => {
    const marker = new RegExp(`\\{\\{\\s*${escapeRegExp(placeholder)}\\s*\\}\\}`, "g");
    return result.replace(marker, () => value);
  }, text);
}

export function filledTemplateFilename(title: string): string {
  const safeTitle = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");

  return `${safeTitle || "tramite-completado"}.docx`;
}

export async function generateFilledTemplate(params: {
  templateBytes: Buffer;
  templateContentType: string;
  templateText: string;
  title: string;
  values: Record<string, string>;
}): Promise<Buffer> {
  const values = templateValues(params.templateText, params.values);

  if (params.templateContentType === DOCX_CONTENT_TYPE) {
    const zip = new PizZip(params.templateBytes);
    const document = new Docxtemplater(zip, {
      delimiters: { start: "{{", end: "}}" },
      parser: (tag) => ({
        get: (scope) => scope[tag.trim()],
      }),
      paragraphLoop: true,
      linebreaks: true,
    });
    document.render(values);
    return document.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    }) as Buffer;
  }

  const text = replaceTextMarkers(params.templateText, values);
  const paragraphs = text.split("\n").map((line, index) =>
    index === 0
      ? new Paragraph({ text: line, heading: HeadingLevel.HEADING_1 })
      : new Paragraph({ text: line }),
  );
  const document = new Document({
    creator: "Lexora",
    title: params.title,
    sections: [{ children: paragraphs }],
  });
  return Packer.toBuffer(document);
}
