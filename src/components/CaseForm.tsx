"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { AlertIcon } from "@/components/icons";
import { apiErrorMessage } from "@/lib/apiErrorMessage";
import { validateCase, type CaseFieldErrors } from "@/lib/caseValidation";
import { CASE_STATUS_LABELS, type CaseDetail, type CaseInput, type CaseStatus } from "@/types/case";

type CaseFormProps = {
  caseDetail?: CaseDetail;
};

const STATUS_OPTIONS = Object.entries(CASE_STATUS_LABELS).map(([value, label]) => ({ value, label }));

function readText(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export default function CaseForm({ caseDetail }: CaseFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<CaseFieldErrors>({});
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const data: CaseInput = {
      title: readText(formData, "title"),
      description: readText(formData, "description"),
    };

    if (caseDetail) {
      data.status = readText(formData, "status") as CaseStatus;
    }

    const errors = validateCase(data);

    setFieldErrors(errors);

    if (errors.title) {
      setError(null);
      document.getElementById("title")?.focus();
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      const response = await fetch(caseDetail ? `/api/v1/cases/${caseDetail.id}` : "/api/v1/cases", {
        method: caseDetail ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const savedCase: CaseDetail = await response.json();

        form.reset();
        router.push(`/casos/${savedCase.id}`);
        return;
      }

      setError(
        apiErrorMessage(response.status, "No se pudo guardar el caso. Intentá de nuevo.", {
          403: "Solo el propietario puede editar este caso.",
          404: "El caso ya no existe o perdiste el acceso.",
          400: "Los datos no son válidos. Revisalos e intentá de nuevo.",
        }),
      );
    } catch {
      setError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col">
      <Input label="Título" name="title" required defaultValue={caseDetail?.title} error={fieldErrors.title} />
      <Textarea label="Descripción" name="description" defaultValue={caseDetail?.description ?? undefined} />
      {caseDetail && (
        <Select label="Estado" name="status" options={STATUS_OPTIONS} defaultValue={caseDetail.status} />
      )}

      {error && (
        <div
          role="alert"
          className="mb-3 flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          <AlertIcon className="size-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Guardando..." : caseDetail ? "Guardar cambios" : "Crear caso"}
      </Button>
    </form>
  );
}