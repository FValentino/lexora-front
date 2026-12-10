import type { PresignedUpload } from "@/types/document";

export class UploadError extends Error {}

const PRESIGN_ERRORS: Record<number, string> = {
  401: "Tu sesión venció. Volvé a iniciar sesión.",
  404: "El caso ya no existe o perdiste el acceso.",
  422: "El servidor no aceptó el archivo. Tiene que ser un PDF de hasta 10 MB.",
};

async function requestUploadUrl(caseId: string, file: File): Promise<PresignedUpload> {
  const response = await fetch("/api/v1/documents/presign-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      caseId,
      fileName: file.name,
      contentType: file.type,
      sizeBytes: file.size,
    }),
  });

  if (!response.ok) {
    throw new UploadError(PRESIGN_ERRORS[response.status] ?? "No se pudo iniciar la subida. Intentá de nuevo.");
  }

  return response.json();
}

async function sendToStorage({ uploadUrl, headers }: PresignedUpload, file: File): Promise<void> {
  const response = await fetch(uploadUrl, { method: "PUT", headers, body: file });

  if (!response.ok) {
    throw new UploadError("No se pudo subir el archivo. Intentá de nuevo.");
  }
}

async function confirmUpload(documentId: string): Promise<void> {
  const response = await fetch(`/api/v1/documents/${documentId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ status: "disponible" }),
  });

  if (!response.ok) {
    throw new UploadError("El archivo se subió, pero no se pudo confirmar. Intentá de nuevo.");
  }
}

export async function uploadDocument(caseId: string, file: File): Promise<void> {
  const presignedUpload = await requestUploadUrl(caseId, file);

  await sendToStorage(presignedUpload, file);
  await confirmUpload(presignedUpload.documentId);
}