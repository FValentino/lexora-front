"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Pagination from "@/components/Pagination";
import { useCaseDocuments } from "@/hooks/useCaseDocuments";
import { slugifyModelTitle } from "@/lib/modelSlug";
import { downloadDocument, DownloadError } from "@/lib/downloadDocument";
import type { CaseDocument } from "@/types/document";
import type { ModelListItem } from "@/types/model";

type SuggestedField = {
  placeholder: string;
  value: string | null;
  citation: {
    sourceId: string;
    sourceTitle: string;
    pageNumber: number | null;
    quote: string;
  } | null;
};

type TemplateSuggestionsResponse = {
  fields: SuggestedField[];
  notConsultedDocuments: string[];
};

function apiMessage(body: unknown): string | null {
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "message" in body.error &&
    typeof body.error.message === "string"
  ) {
    return body.error.message;
  }
  return null;
}

function isPdf(document: CaseDocument): boolean {
  return document.contentType === "application/pdf";
}

export default function CaseTemplateFill({ caseId }: { caseId: string }) {
  const [documentPage, setDocumentPage] = useState(1);
  const [models, setModels] = useState<ModelListItem[]>([]);
  const [selectedModelId, setSelectedModelId] = useState("");
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [fields, setFields] = useState<SuggestedField[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState<Record<string, boolean>>({});
  const [notConsultedDocuments, setNotConsultedDocuments] = useState<string[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const documentsResult = useCaseDocuments(caseId, documentPage);
  const selectedModel = useMemo(
    () => models.find((model) => model.id === selectedModelId) ?? null,
    [models, selectedModelId],
  );
  const fieldsReviewed = fields.length > 0 && fields.every((field) => reviewed[field.placeholder]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadModels() {
      try {
        const response = await fetch("/api/v1/models?libraryKind=tramite&limit=100&sort=title", {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) {
          setModelsError("No se pudieron cargar las bases de trámite.");
          return;
        }
        const body: { items: ModelListItem[] } = await response.json();
        setModels(body.items.filter((model) => Boolean(model.templateFileName)));
      } catch {
        if (!controller.signal.aborted) setModelsError("No se pudieron cargar las bases de trámite.");
      } finally {
        if (!controller.signal.aborted) setIsLoadingModels(false);
      }
    }

    void loadModels();
    return () => controller.abort();
  }, []);

  function toggleDocument(documentId: string) {
    setSelectedDocumentIds((current) =>
      current.includes(documentId)
        ? current.filter((id) => id !== documentId)
        : [...current, documentId],
    );
    setFields([]);
    setValues({});
    setReviewed({});
  }

  async function suggestValues() {
    if (!selectedModelId || selectedDocumentIds.length === 0) return;
    setError(null);
    setFields([]);
    setValues({});
    setReviewed({});
    setNotConsultedDocuments([]);
    setIsSuggesting(true);

    try {
      const response = await fetch(`/api/v1/cases/${caseId}/template-fill`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          modelId: selectedModelId,
          documentIds: selectedDocumentIds,
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        setError(apiMessage(body) ?? "No se pudieron proponer los datos.");
        return;
      }

      const result = body as TemplateSuggestionsResponse;
      setFields(result.fields);
      setValues(Object.fromEntries(result.fields.map((field) => [field.placeholder, field.value ?? ""])));
      setNotConsultedDocuments(result.notConsultedDocuments);
    } catch {
      setError("No se pudo conectar con el servidor. Intentá de nuevo.");
    } finally {
      setIsSuggesting(false);
    }
  }

  async function generateDocument() {
    if (!selectedModel || !fieldsReviewed) return;
    setError(null);
    setIsGenerating(true);

    try {
      const response = await fetch(`/api/v1/cases/${caseId}/template-fill/document`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ modelId: selectedModel.id, values }),
      });
      if (!response.ok) {
        const body: unknown = await response.json();
        setError(apiMessage(body) ?? "No se pudo generar el documento.");
        return;
      }

      const documentBlob = await response.blob();
      const downloadUrl = URL.createObjectURL(documentBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${slugifyModelTitle(selectedModel.title) || "tramite-completado"}.docx`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1_000);
    } catch {
      setError("No se pudo conectar con el servidor. Intentá de nuevo.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function downloadCitationDocument(documentId: string) {
    try {
      await downloadDocument(documentId);
    } catch (downloadError) {
      setError(
        downloadError instanceof DownloadError
          ? downloadError.message
          : "No se pudo abrir el documento citado.",
      );
    }
  }

  function renderDocuments() {
    if (documentsResult.status === "loading") {
      return <p className="text-sm text-slate-500">Cargando documentos del caso...</p>;
    }
    if (documentsResult.status === "error" || !documentsResult.data) {
      return <p role="alert" className="text-sm text-red-700">No se pudieron cargar los documentos del caso.</p>;
    }
    if (documentsResult.data.items.length === 0) {
      return <p className="text-sm text-slate-500">Este caso todavía no tiene documentos disponibles.</p>;
    }

    return (
      <>
        <ul className="divide-y divide-slate-200">
          {documentsResult.data.items.map((document) => (
            <li key={document.id} className="py-2">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedDocumentIds.includes(document.id)}
                  disabled={!isPdf(document) || isSuggesting}
                  onChange={() => toggleDocument(document.id)}
                  className="mt-1 size-4 accent-accent"
                />
                <span className="min-w-0">
                  <span className="block break-words font-medium text-slate-900">{document.fileName}</span>
                  <span className="text-xs text-slate-500">
                    {isPdf(document) ? "PDF" : "Formato no compatible"} · {document.uploadedBy.fullName}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <Pagination
          page={documentsResult.data.page}
          totalPages={documentsResult.data.totalPages}
          total={documentsResult.data.total}
          limit={documentsResult.data.limit}
          onPageChange={setDocumentPage}
        />
      </>
    );
  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 md:p-8">
      <h2 className="mb-2 text-lg font-semibold text-primary">Completar una base de trámite</h2>
      <p className="mb-5 text-sm text-slate-600">
        Elegí una base y los documentos que querés usar. Solo los archivos seleccionados se enviarán a Groq.
        Revisá cada valor y su cita antes de generar el borrador.
      </p>

      {modelsError ? (
        <p role="alert" className="mb-4 text-sm text-red-700">{modelsError}</p>
      ) : (
        <label className="mb-4 flex flex-col gap-2 text-sm font-medium text-slate-800">
          Base de trámite
          <select
            value={selectedModelId}
            onChange={(event) => {
              setSelectedModelId(event.target.value);
              setFields([]);
              setValues({});
              setReviewed({});
            }}
            disabled={isLoadingModels || isSuggesting}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">{isLoadingModels ? "Cargando..." : "Elegí una base"}</option>
            {models.map((model) => (
              <option key={model.id} value={model.id}>{model.title}</option>
            ))}
          </select>
        </label>
      )}

      <fieldset className="mb-4 rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-800">Documentos del caso</legend>
        {renderDocuments()}
      </fieldset>

      {selectedDocumentIds.length > 5 && (
        <p role="alert" className="mb-3 text-sm text-red-700">Seleccioná como máximo 5 documentos por consulta.</p>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <Button
          onClick={suggestValues}
          disabled={!selectedModelId || selectedDocumentIds.length === 0 || selectedDocumentIds.length > 5 || isSuggesting}
        >
          {isSuggesting ? "Analizando documentos..." : "Proponer datos con IA"}
        </Button>
      </div>

      {notConsultedDocuments.length > 0 && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          No se pudieron analizar estos archivos: {notConsultedDocuments.join(", ")}.
        </p>
      )}

      {fields.length > 0 && (
        <div className="mb-5 flex flex-col gap-4">
          <h3 className="font-semibold text-slate-900">Revisá los campos propuestos</h3>
          {fields.map((field) => (
            <div key={field.placeholder} className="rounded-2xl border border-slate-200 p-4">
              <label className="flex flex-col gap-2 text-sm font-semibold text-slate-800">
                {field.placeholder}
                <textarea
                  rows={2}
                  value={values[field.placeholder] ?? ""}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, [field.placeholder]: event.target.value }));
                    setReviewed((current) => ({ ...current, [field.placeholder]: false }));
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-normal"
                  placeholder="Sin evidencia; podés completarlo manualmente o dejar el marcador."
                />
              </label>
              {field.citation ? (
                <blockquote className="mt-3 border-l-2 border-primary-mid pl-3 text-sm text-slate-600">
                  <p className="font-medium">
                    Evidencia sugerida: {field.citation.sourceTitle}
                    {field.citation.pageNumber ? ` · página ${field.citation.pageNumber}` : ""}
                  </p>
                  <p className="mt-1">&ldquo;{field.citation.quote}&rdquo;</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (field.citation) void downloadCitationDocument(field.citation.sourceId);
                    }}
                    className="mt-2 text-sm font-medium text-accent underline underline-offset-2"
                  >
                    Descargar documento citado
                  </button>
                  {values[field.placeholder] !== field.value && (
                    <p className="mt-1 text-xs text-amber-800">El valor fue editado; la cita respalda la sugerencia original.</p>
                  )}
                </blockquote>
              ) : (
                <p className="mt-2 text-sm text-amber-800">
                  No se encontró evidencia suficiente. El marcador quedará en el documento si lo dejás vacío.
                </p>
              )}
              <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(reviewed[field.placeholder])}
                  onChange={(event) => setReviewed((current) => ({
                    ...current,
                    [field.placeholder]: event.target.checked,
                  }))}
                  className="size-4 accent-accent"
                />
                Revisé este valor
              </label>
            </div>
          ))}
          <Button onClick={generateDocument} disabled={!fieldsReviewed || isGenerating}>
            {isGenerating ? "Generando borrador..." : "Generar borrador DOCX"}
          </Button>
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </section>
  );
}
