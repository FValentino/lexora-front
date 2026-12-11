"use client";

import { useState } from "react";
import { DocumentIcon } from "@/components/icons";
import { downloadDocument, DownloadError } from "@/lib/downloadDocument";
import { formatDate, formatFileSize } from "@/lib/format";
import type { CaseDocument } from "@/types/document";

type DocumentRowProps = {
  document: CaseDocument;
};

const actionClass =
  "rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-primary-mid hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid disabled:pointer-events-none disabled:opacity-50";

export default function DocumentRow({ document }: DocumentRowProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setError(null);
    setIsDownloading(true);

    try {
      await downloadDocument(document.id);
    } catch (downloadError) {
      setError(
        downloadError instanceof DownloadError
          ? downloadError.message
          : "No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo."
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <li className="py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <DocumentIcon className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="break-words font-medium text-slate-900">{document.fileName}</p>
            <p className="text-sm text-slate-500">
              {formatFileSize(document.sizeBytes)} · Subido por {document.uploadedBy.fullName} el{" "}
              <time dateTime={document.createdAt}>{formatDate(document.createdAt)}</time>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          aria-label={`Descargar ${document.fileName}`}
          className={`shrink-0 self-start sm:self-auto ${actionClass}`}
        >
          {isDownloading ? "Descargando..." : "Descargar"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </li>
  );
}