import { apiErrorMessage } from "@/lib/apiErrorMessage";

type DownloadUrl = {
  downloadUrl: string;
  fileName: string;
  expiresAt: string;
};

export class DownloadError extends Error {}

export async function downloadDocument(documentId: string): Promise<void> {
  const response = await fetch(`/api/v1/documents/${documentId}/download-url`, { credentials: "include" });

  if (!response.ok) {
    throw new DownloadError(
      apiErrorMessage(response.status, "No se pudo descargar el documento. Intentá de nuevo.", {
        404: "El documento ya no existe o no tenés acceso.",
      }),
    );
  }

  const { downloadUrl, fileName }: DownloadUrl = await response.json();
  const link = document.createElement("a");

  link.href = downloadUrl;
  link.download = fileName;
  link.click();
}