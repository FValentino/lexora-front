import { formatFileSize } from "@/lib/format";

export const ALLOWED_DOCUMENT_TYPES = ["application/pdf"];
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
export const MAX_FILE_NAME_LENGTH = 255;

export function validateDocumentFile(file: File): string | null {
  if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
    return `"${file.name}" no es un PDF. Solo se pueden subir archivos PDF.`;
  }

  if (file.size === 0) {
    return `"${file.name}" está vacío.`;
  }

  if (file.size > MAX_DOCUMENT_SIZE) {
    return `"${file.name}" supera el máximo de ${formatFileSize(MAX_DOCUMENT_SIZE)}.`;
  }

  if (file.name.length > MAX_FILE_NAME_LENGTH) {
    return `El nombre del archivo es muy largo. Puede tener hasta ${MAX_FILE_NAME_LENGTH} caracteres.`;
  }

  return null;
}