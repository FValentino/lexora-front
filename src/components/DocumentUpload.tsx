"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import FilePicker from "@/components/ui/FilePicker";
import ProgressBar from "@/components/ui/ProgressBar";
import { DocumentIcon } from "@/components/icons";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_SIZE, validateDocumentFile } from "@/lib/documentValidation";
import { formatFileSize } from "@/lib/format";
import { confirmUpload, ConfirmError, uploadDocument, UploadError } from "@/lib/uploadDocument";

type DocumentUploadProps = {
  caseId: string;
  onUploaded: () => void;
};

export default function DocumentUpload({ caseId, onUploaded }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(true);
  const [pendingDocumentId, setPendingDocumentId] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [wasCancelled, setWasCancelled] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const isUploading = progress !== null;
  const hasFailed = error !== null || wasCancelled;

  useEffect(() => {
    if (!isUploading) return;

    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    window.addEventListener("beforeunload", warnBeforeLeaving);

    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [isUploading]);

  function resetStatus() {
    setError(null);
    setCanRetry(true);
    setPendingDocumentId(null);
    setWasCancelled(false);
  }

  function handleSelect(selectedFile: File) {
    const validationError = validateDocumentFile(selectedFile);

    resetStatus();
    setError(validationError);
    setFile(validationError ? null : selectedFile);
    setUploadedName(null);
  }

  function handleRemove() {
    resetStatus();
    setFile(null);
  }

  async function runUpload(upload: (signal: AbortSignal) => Promise<void>) {
    if (!file) return;

    const controller = new AbortController();

    controllerRef.current = controller;
    resetStatus();

    try {
      await upload(controller.signal);

      setUploadedName(file.name);
      setFile(null);
      onUploaded();
    } catch (uploadError) {
      if (controller.signal.aborted) {
        setWasCancelled(true);
      } else if (uploadError instanceof UploadError) {
        setError(uploadError.message);
        setCanRetry(uploadError.canRetry);
        if (uploadError instanceof ConfirmError) setPendingDocumentId(uploadError.documentId);
      } else {
        setError("Algo salió mal al subir el archivo. Intentá de nuevo.");
      }
    } finally {
      setProgress(null);
    }
  }

  function handleUpload() {
    if (!file) return;

    setProgress(0);
    runUpload((signal) => uploadDocument(caseId, file, { signal, onProgress: setProgress }));
  }

  function handleRetryConfirm() {
    const documentId = pendingDocumentId;

    if (!documentId) return;

    setProgress(100);
    runUpload(() => confirmUpload(documentId));
  }

  function statusText() {
    if (progress === 100) return "Confirmando...";
    if (isUploading) return "Subiendo...";
    if (pendingDocumentId) return "Subido, falta confirmar";
    if (wasCancelled) return "Subida cancelada";
    if (error) return "No se subió";
    return "Listo para subir";
  }

  function renderMainAction() {
    if (isUploading || !canRetry) return null;
    if (pendingDocumentId) return <Button onClick={handleRetryConfirm}>Reintentar confirmación</Button>;
    return <Button onClick={handleUpload}>{hasFailed ? "Reintentar" : "Subir documento"}</Button>;
  }

  return (
    <div className="mb-6">
      <FilePicker
        id="document-file"
        label={file ? "Elegir otro archivo" : "Elegir un archivo"}
        hint={`Solo PDF, hasta ${formatFileSize(MAX_DOCUMENT_SIZE)}`}
        accept={ALLOWED_DOCUMENT_TYPES}
        error={error}
        disabled={isUploading}
        onSelect={handleSelect}
      />

      {file && (
        <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <DocumentIcon className="size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1" role="status">
              <p className="break-words font-medium text-slate-900">{file.name}</p>
              <p className="text-sm text-slate-500">
                {formatFileSize(file.size)} · {statusText()}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={isUploading ? () => controllerRef.current?.abort() : handleRemove}
                disabled={progress === 100}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid disabled:pointer-events-none disabled:opacity-50"
              >
                {isUploading ? "Cancelar" : "Quitar"}
              </button>
              {renderMainAction()}
            </div>
          </div>
          {isUploading && <ProgressBar value={progress} label={`Progreso de ${file.name}`} />}
        </div>
      )}

      {uploadedName && (
        <p role="status" className="mt-3 text-sm font-medium text-emerald-800">
          &quot;{uploadedName}&quot; se subió correctamente.
        </p>
      )}
    </div>
  );
}