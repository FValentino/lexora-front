export const MAX_TEMPLATE_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_TEMPLATE_FILE_NAME_LENGTH = 255;
export const MAX_TEMPLATE_TEXT_CHARS = 250_000;
export const MAX_TEMPLATE_PDF_PAGES = 100;

export const TEMPLATE_ACCEPTED_EXTENSIONS = [".docx", ".pdf", ".txt"] as const;
export const TEMPLATE_ACCEPT_ATTRIBUTE = TEMPLATE_ACCEPTED_EXTENSIONS.join(",");

export const TEMPLATE_CONTENT_TYPES = {
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
} as const;
