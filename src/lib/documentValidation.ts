import { formatFileSize } from "@/lib/format";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE,
  MAX_FILE_NAME_LENGTH,
} from "@/constants/documents";

export { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_SIZE, MAX_FILE_NAME_LENGTH };

export function validateDocumentFile(file: File): string | null {
  if (!ALLOWED_DOCUMENT_TYPES.some((type) => type === file.type)) {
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