"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ModelForm from "@/components/ModelForm";
import EmptyState from "@/components/ui/EmptyState";
import { BookIcon } from "@/components/icons";
import type { Model } from "@/types/model";
import CopyButton from "@/components/CopyButton";
import DocxDownloadButton from "@/components/DocxDownloadButton";
import type { Source } from "@/types/source";

type LoadStatus = "loading" | "ready" | "not-found" | "forbidden" | "error";

export default function EditModelPage() {
  const { modelId } = useParams<{ modelId: string }>();
  const [model, setModel] = useState<Model | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");

  useEffect(() => {
    async function loadModel() {
      try {
        const [modelResponse, sourcesResponse] = await Promise.all([
          fetch(`/api/v1/models/${modelId}`, { credentials: "include" }),
          fetch(`/api/v1/models/${modelId}/sources`, { credentials: "include" }),
        ]);

        if (modelResponse.status === 404) {
          setStatus("not-found");
          return;
        }

        if (!modelResponse.ok || !sourcesResponse.ok) {
          setStatus("error");
          return;
        }

        const loadedModel: Model = await modelResponse.json();
        if (!loadedModel.canEdit) {
          setStatus("forbidden");
          return;
        }

        const sourcesBody: { items: Source[] } = await sourcesResponse.json();

        setModel(loadedModel);
        setSources(sourcesBody.items);
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    }

    loadModel();
  }, [modelId]);

  if (status === "loading") {
    return <p role="status">Cargando...</p>;
  }

  if (status === "not-found") {
    return (
      <EmptyState
        title="No encontramos este modelo"
        description="Puede que se haya eliminado o que el enlace esté mal."
        icon={<BookIcon />}
      />
    );
  }

  if (status === "forbidden") {
    return (
      <EmptyState
        title="No tenés permiso para editar este modelo"
        description="Solo quien lo creó o una persona administradora puede modificarlo."
        icon={<BookIcon />}
      />
    );
  }

  if (status === "error" || !model) {
    return (
      <EmptyState
        title="No se pudo cargar el modelo"
        description="Revisá tu conexión e intentá de nuevo."
        icon={<BookIcon />}
      />
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl md:text-3xl font-bold">
          {model.libraryKind === "tramite"
            ? "Editar base de trámite"
            : model.libraryKind === "reporte"
              ? "Editar base de reporte"
              : "Editar modelo"}
        </h1>
        <div className="flex flex-col items-center gap-2 sm:flex-row">
          <CopyButton text={model.contentMd} />
          {model.libraryKind !== "tramite" && (
            <DocxDownloadButton modelId={model.id} title={model.title} />
          )}
        </div>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-10">
        <ModelForm model={model} initialSources={sources} />
      </div>
    </>
  );
}