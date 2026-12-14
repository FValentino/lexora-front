import type { PresignedUpload } from "@/types/document";
import { apiErrorMessage } from "@/lib/apiErrorMessage";

export class UploadError extends Error {
  canRetry: boolean;

  constructor(message: string, canRetry = true) {
    super(message);
    this.canRetry = canRetry;
  }
}

export class ConfirmError extends UploadError {
  documentId: string;

  constructor(documentId: string) {
    super("El archivo se subió, pero no se pudo confirmar. Reintentá para confirmarlo sin volver a subirlo.");
    this.documentId = documentId;
  }
}

export type UploadOptions = {
  signal: AbortSignal;
  onProgress: (percentage: number) => void;
};

const CONNECTION_ERROR = "No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.";

async function requestUploadUrl(caseId: string, file: File, signal: AbortSignal): Promise<PresignedUpload> {
  let response: Response;

  try {
    response = await fetch("/api/v1/documents/presign-upload", {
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
  } catch {
    throw new UploadError(CONNECTION_ERROR);
  }

  if (!response.ok) {
    throw new UploadError(
      apiErrorMessage(response.status, "No se pudo iniciar la subida. Intentá de nuevo.", {
        404: "El caso ya no existe o perdiste el acceso.",
        422: "El servidor no aceptó el archivo. Tiene que ser un PDF de hasta 10 MB.",
      }),
      response.status === 401 || response.status === 403 || response.status === 404 || response.status === 422,
    );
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

export async function confirmUpload(documentId: string): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`/api/v1/documents/${documentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: "disponible" }),
    });
  } catch {
    throw new ConfirmError(documentId);
  }

  if (response.status === 401) {
    throw new UploadError(apiErrorMessage(response.status, "No se pudo confirmar la subida."), false);
  }

  if (response.status === 404) {
    throw new UploadError(
      apiErrorMessage(response.status, "No se pudo confirmar la subida.", {
        404: "El caso ya no existe o perdiste el acceso.",
      }),
      false,
    );
  }

  if (!response.ok) {
    throw new ConfirmError(documentId);
  }
}

export async function uploadDocument(caseId: string, file: File, options: UploadOptions): Promise<void> {
  const presignedUpload = await requestUploadUrl(caseId, file, options.signal);

  await sendToStorage(presignedUpload, file, options);
  await confirmUpload(presignedUpload.documentId);
}