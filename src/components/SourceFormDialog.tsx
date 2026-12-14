"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";
import { AlertIcon } from "@/components/icons";
import { categoryPath, useCatalogs } from "@/hooks/useCatalogs";
import { validateSource, type SourceFieldErrors } from "@/lib/sourceValidation";
import { SOURCE_TYPE_LABELS, type Source, type SourceInput, type SourceType } from "@/types/source";
import { ALLOWED_SOURCE_FILE_TYPES, MAX_SOURCE_FILE_NAME_LENGTH, MAX_SOURCE_FILE_SIZE } from "@/constants/sourceFiles";

type SourceFormDialogProps = {
  categoryId?: string;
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

export default function SourceFormDialog({ categoryId, onClose, onSelect }: SourceFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<SourceFieldErrors>({});
  const [existing, setExisting] = useState<Source | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [categoryIds, setCategoryIds] = useState<string[]>(categoryId ? [categoryId] : []);
  const { catalogs, hasError: catalogsFailed } = useCatalogs();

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
      categoryIds,
    };

    if (file && file.name.length > MAX_SOURCE_FILE_NAME_LENGTH) {
      setError(`El nombre del archivo puede tener hasta ${MAX_SOURCE_FILE_NAME_LENGTH} caracteres.`);
      return;
    }
    if (file && !ALLOWED_SOURCE_FILE_TYPES.includes(file.type as (typeof ALLOWED_SOURCE_FILE_TYPES)[number])) {
      setError("El archivo debe ser PDF, JPEG, PNG o WebP.");
      return;
    }
    if (file && file.size > MAX_SOURCE_FILE_SIZE) {
      setError(`El archivo supera el máximo de ${Math.floor(MAX_SOURCE_FILE_SIZE / (1024 * 1024))} MB.`);
      return;
    }

    const errors = validateSource(data);
    if (!data.url && !file) {
      errors.url = "Agregá una dirección web o adjuntá un archivo.";
    } else if (file && data.type === "link" && !data.url) {
      delete errors.url;
    }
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
      const response = await fetch(file ? "/api/v1/sources/presign-upload" : "/api/v1/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(file
          ? {
              ...data,
              fileName: file.name,
              contentType: file.type,
              sizeBytes: file.size,
            }
          : data),
      });

      if (response.ok) {
        if (!file) {
          const body: { data: Source } = await response.json();
          onSelect(body.data);
          return;
        }

        const upload: {
          sourceId: string;
          uploadUrl: string;
          headers: Record<string, string>;
        } = await response.json();
        const uploaded = await fetch(upload.uploadUrl, {
          method: "PUT",
          headers: upload.headers,
          body: file,
        });
        if (!uploaded.ok) {
          setError("No se pudo subir el archivo. Intentá nuevamente.");
          return;
        }

        const confirmed = await fetch(`/api/v1/sources/${upload.sourceId}/confirm-upload`, {
          method: "POST",
          credentials: "include",
        });
        if (!confirmed.ok) {
          setError("El archivo se subió, pero no se pudo publicar la fuente. Intentá nuevamente.");
          return;
        }
        const body: { source: Source } = await confirmed.json();
        onSelect(body.source);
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
      <p className="mb-4 text-center text-sm text-slate-600">
        Las fuentes están disponibles para todo el estudio. Podés asociarla a una o más categorías para que los modelos la encuentren.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <Input label="Título" name="source-title" required error={fieldErrors.title} />
        <Select label="Tipo" name="source-type" placeholder="Elegí un tipo" options={typeOptions} required error={fieldErrors.type} />
        <Input label="Emisor" name="source-issuer" placeholder="Por ejemplo: Congreso de la Nación" error={fieldErrors.issuer} />
        <Input label="Dirección web" name="source-url" type="url" placeholder="https://..." error={fieldErrors.url} />
        <label htmlFor="source-file" className="mb-1 text-center text-lg font-bold">Archivo (opcional)</label>
        <input
          id="source-file"
          type="file"
          accept={ALLOWED_SOURCE_FILE_TYPES.join(",")}
          onChange={(event) => {
            setError(null);
            setFile(event.target.files?.[0] ?? null);
          }}
          className="w-full rounded-2xl border border-slate-300 p-3 text-sm"
        />
        <p className="text-center text-xs text-slate-500">PDF, JPEG, PNG o WebP; máximo 10 MB.</p>
        <Input label="Fecha de publicación" name="source-publishedAt" type="date" />
        <Textarea label="Notas" name="source-notes" rows={2} />

        <fieldset className="my-3 flex flex-col gap-2">
          <legend className="mb-2 w-full text-center text-lg font-bold">Categorías</legend>
          {catalogsFailed && <p className="text-center text-sm text-red-700">No se pudieron cargar las categorías.</p>}
          {!catalogs && !catalogsFailed && <p role="status" className="text-center text-sm text-slate-500">Cargando categorías...</p>}
          {catalogs?.categories.map((category) => (
            <label key={category.id} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={categoryIds.includes(category.id)}
                onChange={(event) => setCategoryIds((current) =>
                  event.target.checked
                    ? [...current, category.id]
                    : current.filter((id) => id !== category.id),
                )}
              />
              {categoryPath(category, catalogs.categories)}
            </label>
          ))}
        </fieldset>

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