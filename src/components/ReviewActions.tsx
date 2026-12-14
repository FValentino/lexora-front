"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import type { ModelStatus } from "@/types/model";

type ReviewActionsProps = {
  modelId: string;
  currentStatus: ModelStatus;
  onSuccess: () => void;
};

export default function ReviewActions({ modelId, currentStatus, onSuccess }: ReviewActionsProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isReviewed = currentStatus === "revisado";
  const nextStatus: ModelStatus = isReviewed ? "pendiente_revision" : "revisado";
  const label = isReviewed ? "Marcar como pendiente de revisión" : "Marcar como revisado";

  async function handleClick() {
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/models/${modelId}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reviewStatus: nextStatus }),
      });

      if (!response.ok) {
        if (response.status === 403) {
          setError("No tenés permisos para cambiar el estado de revisión.");
        } else if (response.status === 404) {
          setError("No encontramos el modelo.");
        } else {
          setError("No se pudo actualizar el estado de revisión. Intentá de nuevo.");
        }
        return;
      }

      onSuccess();
    } catch {
      setError("No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button onClick={handleClick} disabled={isSaving}>
        {isSaving ? "Guardando..." : label}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
