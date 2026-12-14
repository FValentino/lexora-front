"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { AlertIcon } from "@/components/icons";
import { slugifyCategoryName } from "@/lib/categorySlug";
import type { Category } from "@/types/catalog";

type CategoryFormDialogProps = {
  categories: Category[];
  onClose: () => void;
  onCreated: () => void;
};

type FieldErrors = {
  name?: string;
  slug?: string;
  kind?: string;
  parentId?: string;
};

type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message?: string }>;
  };
};

const kindOptions = [
  { value: "rama", label: "Rama" },
  { value: "tramite", label: "Trámite" },
  { value: "tipo", label: "Tipo" },
];

function isFieldName(value: string | undefined): value is keyof FieldErrors {
  return value === "name" || value === "slug" || value === "kind" || value === "parentId";
}

function categoryOptions(categories: Category[]) {
  function pathOf(category: Category): string {
    const parent = categories.find((candidate) => candidate.id === category.parentId);
    return parent ? `${pathOf(parent)} › ${category.name}` : category.name;
  }

  return categories.map((category) => ({ value: category.id, label: pathOf(category) }));
}

export default function CategoryFormDialog({ categories, onClose, onCreated }: CategoryFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(slugifyCategoryName(value));
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const parentIdValue = String(formData.get("parentId") ?? "");
    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      kind: String(formData.get("kind") ?? "rama"),
      parentId: parentIdValue ? parentIdValue : null,
    };

    setError(null);
    setFieldErrors({});
    setIsSaving(true);

    try {
      const response = await fetch("/api/v1/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onCreated();
        return;
      }

      if (response.status === 409) {
        setError("Ya existe una categoría con ese slug.");
        return;
      }

      if (response.status === 422) {
        setError("La categoría padre no es válida.");
        return;
      }

      if (response.status === 400) {
        const body: ApiErrorBody = await response.json().catch(() => ({}));
        const details = body.error?.details ?? [];
        const nextErrors: FieldErrors = {};

        for (const detail of details) {
          if (isFieldName(detail.field)) {
            nextErrors[detail.field] = detail.message ?? "Valor inválido";
          }
        }

        setFieldErrors(nextErrors);
        setError("Revisá los campos marcados en rojo.");
        return;
      }

      if (response.status === 403) {
        setError("No tenés permisos para crear categorías.");
        return;
      }

      setError("No se pudo crear la categoría. Intentá de nuevo.");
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
      aria-labelledby="category-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50 md:p-8"
    >
      <h2 id="category-dialog-title" className="mb-2 text-center text-xl font-bold">
        Nueva categoría
      </h2>
      <p className="mb-4 text-center text-sm text-slate-600">
        Creá una categoría para organizar modelos y fuentes.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <Input
          label="Nombre"
          name="name"
          required
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          error={fieldErrors.name}
        />
        <Input
          label="Slug"
          name="slug"
          required
          value={slug}
          onChange={(event) => {
            setSlugEdited(true);
            setSlug(event.target.value);
          }}
          error={fieldErrors.slug}
        />
        <Select label="Tipo" name="kind" defaultValue="rama" options={kindOptions} error={fieldErrors.kind} />
        <Select
          label="Categoría padre (opcional)"
          name="parentId"
          placeholder="Sin categoría padre"
          options={categoryOptions(categories)}
          error={fieldErrors.parentId}
        />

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
            {isSaving ? "Creando..." : "Crear categoría"}
          </Button>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}
