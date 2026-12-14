"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { AlertIcon } from "@/components/icons";

type UserFormDialogProps = {
  onClose: () => void;
  onCreated: () => void;
};

type FieldErrors = {
  full_name?: string;
  email?: string;
  password?: string;
  role?: string;
};

type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message?: string }>;
  };
};

const roleOptions = [
  { value: "user", label: "Abogado" },
  { value: "admin", label: "Administrador" },
];

function isFieldName(value: string | undefined): value is keyof FieldErrors {
  return value === "full_name" || value === "email" || value === "password" || value === "role";
}

export default function UserFormDialog({ onClose, onCreated }: UserFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();

    const formData = new FormData(event.currentTarget);
    const payload = {
      full_name: String(formData.get("full_name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      role: String(formData.get("role") ?? "user"),
    };

    setError(null);
    setFieldErrors({});
    setIsSaving(true);

    try {
      const response = await fetch("/api/v1/users", {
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
        setError("El email ya está registrado.");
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
        setError("No tenés permisos para crear usuarios.");
        return;
      }

      setError("No se pudo crear el usuario. Intentá de nuevo.");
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
      aria-labelledby="user-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50 md:p-8"
    >
      <h2 id="user-dialog-title" className="mb-2 text-center text-xl font-bold">
        Nuevo usuario
      </h2>
      <p className="mb-4 text-center text-sm text-slate-600">
        Creá una cuenta para un miembro del estudio. La contraseña debe tener al menos 8 caracteres.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <Input label="Nombre completo" name="full_name" required error={fieldErrors.full_name} />
        <Input label="Email" name="email" type="email" placeholder="usuario@estudio.com" required error={fieldErrors.email} />
        <Input label="Contraseña" name="password" type="password" required error={fieldErrors.password} />
        <Select label="Rol" name="role" defaultValue="user" options={roleOptions} error={fieldErrors.role} />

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
            {isSaving ? "Creando..." : "Crear usuario"}
          </Button>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}
