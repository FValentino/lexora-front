import type { PresignedUpload } from "@/types/document";

export class UploadError extends Error {}

export type UploadOptions = {
  signal: AbortSignal;
  onProgress: (percentage: number) => void;
};

const PRESIGN_ERRORS: Record<number, string> = {
  401: "Tu sesión venció. Volvé a iniciar sesión.",
  404: "El caso ya no existe o perdiste el acceso.",
  422: "El servidor no aceptó el archivo. Tiene que ser un PDF de hasta 10 MB.",
};

async function requestUploadUrl(caseId: string, file: File, signal: AbortSignal): Promise<PresignedUpload> {
  const response = await fetch("/api/v1/documents/presign-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    signal,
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

function sendToStorage(
  { uploadUrl, headers }: PresignedUpload,
  file: File,
  { signal, onProgress }: UploadOptions
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("PUT", uploadUrl);

    for (const [name, value] of Object.entries(headers)) {
      request.setRequestHeader(name, value);
    }

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new UploadError("No se pudo subir el archivo. Intentá de nuevo."));
    };

    request.onerror = () => {
      reject(new UploadError("La subida se interrumpió. Revisá tu conexión e intentá de nuevo."));
    };

    request.onabort = () => reject(new UploadError("Cancelaste la subida."));

    signal.addEventListener("abort", () => request.abort(), { once: true });

    request.send(file);
  });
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

export async function uploadDocument(caseId: string, file: File, options: UploadOptions): Promise<void> {
  const presignedUpload = await requestUploadUrl(caseId, file, options.signal);

  await sendToStorage(presignedUpload, file, options);
  await confirmUpload(presignedUpload.documentId);
}