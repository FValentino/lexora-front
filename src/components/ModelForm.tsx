"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import { AlertIcon } from "@/components/icons";
import type { Model, ModelInput } from "@/types/model";

type ModelFormProps = {
  model?: Model;
};

function readText(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function readOptional(formData: FormData, name: string) {
  const value = readText(formData, name);
  return value === "" ? null : value;
}

export default function ModelForm({ model }: ModelFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const data: ModelInput = {
      title: readText(formData, "title"),
      slug: readText(formData, "slug"),
      summary: readText(formData, "summary"),
      purpose: readText(formData, "purpose"),
      contentMd: readText(formData, "contentMd"),
      whenToUse: readOptional(formData, "whenToUse"),
      limitations: readOptional(formData, "limitations"),
      requirements: readOptional(formData, "requirements"),
      documentation: readOptional(formData, "documentation"),
    };

    setError(null);
    setIsSaving(true);

    try {
      const response = await fetch(model ? `/api/v1/models/${model.id}` : "/api/v1/models", {
        method: model ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (response.ok) {
        router.push("/biblioteca");
        return;
      }

      if (response.status === 409) {
        setError("Ya existe un modelo con ese slug.");
      } else if (response.status === 404) {
        setError("El modelo ya no existe.");
      } else {
        setError("No se pudo guardar el modelo. Intentá de nuevo.");
      }
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full">
      <Input label="Título" name="title" required defaultValue={model?.title} />
      <Input label="Slug" name="slug" placeholder="carta-documento-haberes" required defaultValue={model?.slug} />
      <Textarea label="Resumen" name="summary" rows={2} required defaultValue={model?.summary} />
      <Textarea label="Propósito" name="purpose" rows={2} required defaultValue={model?.purpose} />
      <Textarea label="Contenido (Markdown)" name="contentMd" rows={12} required defaultValue={model?.contentMd} />
      <Textarea label="Cuándo usarlo" name="whenToUse" rows={2} defaultValue={model?.whenToUse ?? undefined} />
      <Textarea label="Limitaciones" name="limitations" rows={2} defaultValue={model?.limitations ?? undefined} />
      <Textarea label="Requisitos" name="requirements" rows={2} defaultValue={model?.requirements ?? undefined} />
      <Textarea label="Documentación" name="documentation" rows={2} defaultValue={model?.documentation ?? undefined} />

      {error && (
        <div role="alert" className="mb-3 flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <AlertIcon className="size-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Guardando..." : model ? "Guardar cambios" : "Crear modelo"}
      </Button>
    </form>
  );
}