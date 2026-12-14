"use client";

import { useState } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { DocumentIcon } from "@/components/icons";
import { deleteDocument, DeleteError } from "@/lib/deleteDocument";
import { downloadDocument, DownloadError } from "@/lib/downloadDocument";
import { formatDate, formatFileSize } from "@/lib/format";
import type { CaseDocument } from "@/types/document";

type DocumentRowProps = {
  document: CaseDocument;
  canDelete: boolean;
  caseInfo?: { id: string; title: string };
  onDeleted: () => void;
};

const CONNECTION_ERROR = "No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.";

const actionClass =
  "rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-primary-mid hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid disabled:pointer-events-none disabled:opacity-50";

export default function DocumentRow({ document, canDelete, caseInfo, onDeleted }: DocumentRowProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDownload() {
    setError(null);
    setIsDownloading(true);

    try {
      await downloadDocument(document.id);
    } catch (downloadError) {
      setError(downloadError instanceof DownloadError ? downloadError.message : CONNECTION_ERROR);
    } finally {
      setIsDownloading(false);
    }
  }

  function openConfirm() {
    setDeleteError(null);
    setIsConfirmOpen(true);
  }

  async function handleDelete() {
    setDeleteError(null);
    setIsDeleting(true);

    try {
      await deleteDocument(document.id);
      setIsConfirmOpen(false);
      onDeleted();
    } catch (caughtError) {
      setDeleteError(caughtError instanceof DeleteError ? caughtError.message : CONNECTION_ERROR);
    } finally {
      setIsDeleting(false);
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
            {caseInfo && (
              <p className="mt-1 text-sm text-slate-600">
                Caso:{" "}
                <Link
                  href={`/casos/${caseInfo.id}`}
                  className="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
                >
                  {caseInfo.title}
                </Link>
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            aria-label={`Descargar ${document.fileName}`}
            className={actionClass}
          >
            {isDownloading ? "Descargando..." : error ? "Reintentar descarga" : "Descargar"}
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={openConfirm}
              aria-label={`Eliminar ${document.fileName}`}
              className={`${actionClass} hover:border-red-700 hover:text-red-700`}
            >
              Eliminar
            </button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {isConfirmOpen && (
        <ConfirmDialog
          title="¿Eliminar este documento?"
          description={
            <p>
              <span className="break-words font-medium text-slate-900">&quot;{document.fileName}&quot;</span> va a dejar
              de estar disponible para todos los miembros del caso. Esta acción no se puede deshacer.
            </p>
          }
          confirmLabel="Eliminar"
          isConfirming={isDeleting}
          error={deleteError}
          onConfirm={handleDelete}
          onCancel={() => setIsConfirmOpen(false)}
        />
      )}
    </li>
  );
}