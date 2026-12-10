"use client";

import { useState } from "react";
import FilePicker from "@/components/ui/FilePicker";
import { DocumentIcon } from "@/components/icons";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_SIZE, validateDocumentFile } from "@/lib/documentValidation";
import { formatFileSize } from "@/lib/format";

export default function DocumentUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSelect(selectedFile: File) {
    const validationError = validateDocumentFile(selectedFile);

    setError(validationError);
    setFile(validationError ? null : selectedFile);
  }

  return (
    <div className="mb-6">
      <FilePicker
        id="document-file"
        label={file ? "Elegir otro archivo" : "Elegir un archivo"}
        hint={`Solo PDF, hasta ${formatFileSize(MAX_DOCUMENT_SIZE)}`}
        accept={ALLOWED_DOCUMENT_TYPES}
        error={error}
        onSelect={handleSelect}
      />

      {file && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
          <DocumentIcon className="size-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1" role="status">
            <p className="break-words font-medium text-slate-900">{file.name}</p>
            <p className="text-sm text-slate-500">{formatFileSize(file.size)} · Listo para subir</p>
          </div>
          <button
            type="button"
            onClick={() => setFile(null)}
            className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
          >
            Quitar
          </button>
        </div>
      )}
    </div>
  );
}