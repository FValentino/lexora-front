"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import { AlertIcon } from "@/components/icons";
import { validateSource, type SourceFieldErrors } from "@/lib/sourceValidation";
import { SOURCE_TYPE_LABELS, type Source, type SourceInput, type SourceType } from "@/types/source";

type SourceFormDialogProps = {
  onClose: () => void;
  onSelect: (source: Source) => void;
};

const typeOptions = Object.entries(SOURCE_TYPE_LABELS).map(([value, label]) => ({ value, label }));

function readField(formData: FormData, name: string) {
  return String(formData.get(`source-${name}`) ?? "").trim();
}

function readOptionalField(formData: FormData, name: string) {
  const value = readField(formData, name);
  return value === "" ? null : value;
}

export default function SourceFormDialog({ onClose, onSelect }: SourceFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<SourceFieldErrors>({});
  const [existing, setExisting] = useState<Source | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();

    const formData = new FormData(event.currentTarget);
    const data: SourceInput = {
      title: readField(formData, "title"),
      type: readField(formData, "type") as SourceType,
      issuer: readOptionalField(formData, "issuer"),
      url: readOptionalField(formData, "url"),
      publishedAt: readOptionalField(formData, "publishedAt"),
      notes: readOptionalField(formData, "notes"),
    };

    const errors = validateSource(data);
    const firstInvalidField = Object.keys(errors)[0];

    setFieldErrors(errors);
    setExisting(null);

    if (firstInvalidField) {
      setError("Revisá los campos marcados en rojo.");
      document.getElementById(`source-${firstInvalidField}`)?.focus();
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      const response = await fetch("/api/v1/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const body: { data: Source } = await response.json();
        onSelect(body.data);
        return;
      }

      if (response.status === 409) {
        const body: { existing?: Source; error?: { details?: { existing?: Source } } } = await response.json();
        const existing = body.error?.details?.existing ?? body.existing;

        if (!existing) {
          setError("Ya existe una fuente con esa dirección, pero no se pudo cargar para asociarla.");
          return;
        }

        setExisting(existing);
        return;
      }

      setError("No se pudo crear la fuente. Intentá de nuevo.");
    } catch {
      setError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsSaving(false);
    }
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="source-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50 md:p-8"
    >
      <h2 id="source-dialog-title" className="mb-2 text-center text-xl font-bold">
        Nueva fuente
      </h2>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <Input label="Título" name="source-title" required error={fieldErrors.title} />
        <Select label="Tipo" name="source-type" placeholder="Elegí un tipo" options={typeOptions} required error={fieldErrors.type} />
        <Input label="Emisor" name="source-issuer" placeholder="Por ejemplo: Congreso de la Nación" error={fieldErrors.issuer} />
        <Input label="Dirección web" name="source-url" type="url" placeholder="https://..." error={fieldErrors.url} />
        <Input label="Fecha de publicación" name="source-publishedAt" type="date" />
        <Textarea label="Notas" name="source-notes" rows={2} />

        {existing && (
          <div role="alert" className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-900">
            <p>
              Ya existe una fuente con esa dirección: <strong>{existing.title}</strong>.
            </p>
            <button
              type="button"
              onClick={() => onSelect(existing)}
              className="mt-2 font-semibold text-accent hover:underline"
            >
              Usar la existente
            </button>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-3 flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            <AlertIcon className="size-5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            Cancelar
          </button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Guardando..." : "Crear fuente"}
          </Button>
        </div>
      </form>
    </dialog>,
    document.body
  );
}