"use client";

import { useState } from "react";

type DocxDownloadButtonProps = {
  modelId: string;
  title: string;
};

export default function DocxDownloadButton({ modelId, title }: DocxDownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setIsDownloading(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/models/${modelId}/docx`, {
        credentials: "include",
      });

      if (!response.ok) {
        setError(response.status === 401
          ? "Iniciá sesión para descargar el documento."
          : "No se pudo generar el DOCX. Intentá de nuevo.");
        return;
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const filename = disposition?.match(/filename="?([^";]+)"?/i)?.[1] ?? `${title}.docx`;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = filename;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={handleDownload}
        disabled={isDownloading}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60"
      >
        {isDownloading ? "Generando DOCX..." : "Descargar DOCX"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
