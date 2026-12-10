"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import FilePicker from "@/components/ui/FilePicker";
import { DocumentIcon } from "@/components/icons";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_SIZE, validateDocumentFile } from "@/lib/documentValidation";
import { formatFileSize } from "@/lib/format";
import { uploadDocument, UploadError } from "@/lib/uploadDocument";

type DocumentUploadProps = {
  caseId: string;
  onUploaded: () => void;
};

export default function DocumentUpload({ caseId, onUploaded }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  function handleSelect(selectedFile: File) {
    const validationError = validateDocumentFile(selectedFile);

    setError(validationError);
    setFile(validationError ? null : selectedFile);
    setUploadedName(null);
  }

  async function handleUpload() {
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      await uploadDocument(caseId, file);

      setUploadedName(file.name);
      setFile(null);
      onUploaded();
    } catch (uploadError) {
      setError(
        uploadError instanceof UploadError
          ? uploadError.message
          : "No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo."
      );
    } finally {
      setIsUploading(false);
    }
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
        <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center">
          <DocumentIcon className="size-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1" role="status">
            <p className="break-words font-medium text-slate-900">{file.name}</p>
            <p className="text-sm text-slate-500">
              {formatFileSize(file.size)} · {isUploading ? "Subiendo..." : "Listo para subir"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setFile(null)}
              disabled={isUploading}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid disabled:pointer-events-none disabled:opacity-50"
            >
              Quitar
            </button>
            <Button onClick={handleUpload} disabled={isUploading}>
              {isUploading ? "Subiendo..." : "Subir documento"}
            </Button>
          </div>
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