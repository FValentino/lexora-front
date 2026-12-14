"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import { BookIcon } from "@/components/icons";
import CopyButton from "@/components/CopyButton";
import DownloadButton from "@/components/DownloadButton";
import MarkdownPreview from "@/components/MarkdownPreview";
import ModelSources from "@/components/ModelSources";
import ReviewInfo from "@/components/ReviewInfo";
import MissingInfoAlert from "@/components/MissingInfoAlert";
import { categoryPath, useCatalogs } from "@/hooks/useCatalogs";
import { LIBRARY_KIND_LABELS, MODEL_STATUS_LABELS, type Model } from "@/types/model";
import type { Source } from "@/types/source";
import DocxDownloadButton from "@/components/DocxDownloadButton";
import ReviewActions from "@/components/ReviewActions";
import ModelAssistant from "@/components/ModelAssistant";

type LoadStatus = "loading" | "ready" | "not-found" | "error";

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <h2 className="mb-3 text-lg font-semibold text-primary">{title}</h2>
      {children}
    </section>
  );
}

export default function ModelDetailPage() {
  const { modelId } = useParams<{ modelId: string }>();
  const { catalogs } = useCatalogs();
  const [model, setModel] = useState<Model | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");

  const loadModel = useCallback(async () => {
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

      const sourcesBody: { items: Source[] } = await sourcesResponse.json();

      setModel(await modelResponse.json());
      setSources(sourcesBody.items);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [modelId]);

  useEffect(() => {
    void loadModel();
  }, [loadModel]);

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

  if (status === "error" || !model) {
    return (
      <EmptyState
        title="No se pudo cargar el modelo"
        description="Revisá tu conexión e intentá de nuevo."
        icon={<BookIcon />}
      />
    );
  }

  const category = catalogs?.categories.find((c) => c.id === model.categoryId);
  const jurisdiction = catalogs?.jurisdictions.find((j) => j.id === model.jurisdictionId);
  const isModel = model.libraryKind === "modelo";
  const sectionName = isModel ? "modelo" : model.libraryKind === "tramite" ? "trámite" : "reporte";

  return (
    <article className="flex flex-col gap-5">
      <Link href={isModel ? "/biblioteca" : "/biblioteca/tramites"} className="text-sm text-primary-mid hover:underline">
        ← Volver a {isModel ? "modelos" : "trámites y reportes"}
      </Link>

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
            {LIBRARY_KIND_LABELS[model.libraryKind]}
          </span>
          <span className="rounded-full bg-primary-light px-3 py-1 font-semibold text-primary">
            {MODEL_STATUS_LABELS[model.status]}
          </span>
          {category && catalogs && (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-slate-700">
              {categoryPath(category, catalogs.categories)}
            </span>
          )}
          {jurisdiction && (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-slate-700">{jurisdiction.name}</span>
          )}
        </div>
        <h1 className="text-2xl font-bold md:text-3xl">{model.title}</h1>
        <p className="text-slate-600">{model.summary}</p>
      </header>

      <MissingInfoAlert model={model} sources={sources} />
      <ReviewInfo model={model} />
      <p className="text-sm text-slate-600">Autor: {model.authorName ?? "—"}</p>

      <div className="flex flex-wrap gap-3">
        {model.libraryKind === "tramite" ? (
          model.templateFileName ? (
            <a
              href={`/api/v1/models/${model.id}/template`}
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Descargar plantilla original
            </a>
          ) : (
            <p className="text-sm text-amber-800">Esta base todavía no tiene una plantilla cargada.</p>
          )
        ) : (
          <>
            <CopyButton text={model.contentMd} />
            <DownloadButton content={model.contentMd} fileName={`${model.slug}.md`} />
            <DocxDownloadButton modelId={model.id} title={model.title} />
          </>
        )}
        {model.canEdit && (
          <Link
            href={`/biblioteca/${model.id}/editar`}
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-mid"
          >
            {isModel ? "Editar modelo" : `Editar base de ${sectionName}`}
          </Link>
        )}
      </div>

      {model.canEdit && (
        <ReviewActions modelId={model.id} currentStatus={model.status} onSuccess={loadModel} />
      )}

      {isModel && <ModelAssistant modelId={model.id} />}

      <Section title="Propósito">
        <p className="text-slate-700">{model.purpose}</p>
      </Section>

      {model.whenToUse && (
        <Section title="Cuándo usarlo">
          <p className="text-slate-700">{model.whenToUse}</p>
        </Section>
      )}

      {model.limitations && (
        <Section title="Limitaciones">
          <p className="text-slate-700">{model.limitations}</p>
        </Section>
      )}

      <Section title="Requisitos y documentación">
        {model.requirements || model.documentation ? (
          <div className="flex flex-col gap-4">
            {model.requirements && (
              <div>
                <h3 className="mb-1 font-semibold">Requisitos</h3>
                <MarkdownPreview content={model.requirements} />
              </div>
            )}
            {model.documentation && (
              <div>
                <h3 className="mb-1 font-semibold">Documentación</h3>
                <MarkdownPreview content={model.documentation} />
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Este modelo todavía no tiene requisitos ni documentación cargados.</p>
        )}
      </Section>

      <Section id="model-content" title={`Contenido de ${sectionName}`}>
        <MarkdownPreview content={model.contentMd} />
      </Section>

      <Section id="model-sources" title="Fuentes">
        <ModelSources sources={sources} />
      </Section>
    </article>
  );
}