"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Select from "@/components/ui/Select";
import Pagination from "@/components/Pagination";
import SourceFormDialog from "@/components/SourceFormDialog";
import { AlertIcon, BookIcon } from "@/components/icons";
import { SOURCE_TYPE_LABELS, type Source } from "@/types/source";
import { categoryPath, useCatalogs } from "@/hooks/useCatalogs";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const TYPE_OPTIONS = Object.entries(SOURCE_TYPE_LABELS).map(([value, label]) => ({ value, label }));

type SourceResponse = {
  items: Source[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

function isSafeUrl(value: string) {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

export default function SourceLibrary() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const debouncedQuery = useDebouncedValue(query.trim(), 350);
  const { catalogs } = useCatalogs();
  const criteriaKey = JSON.stringify({ q: debouncedQuery, type: typeFilter, categoryId: categoryFilter });
  const hasFilters = debouncedQuery !== "" || typeFilter !== "" || categoryFilter !== "";
  const [pageState, setPageState] = useState({ criteriaKey, page: 1 });
  const page = pageState.criteriaKey === criteriaKey ? pageState.page : 1;
  const [retryIndex, setRetryIndex] = useState(0);
  const requestKey = `${criteriaKey}:${page}:${retryIndex}`;
  const [result, setResult] = useState<{
    requestKey: string;
    status: "loading" | "ready" | "error";
    data: SourceResponse | null;
  }>({ requestKey: "", status: "loading", data: null });
  const isCurrentResult = result.requestKey === requestKey;
  const data = isCurrentResult ? result.data : null;
  const status = isCurrentResult ? result.status : "loading";
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ q: debouncedQuery, page: String(page), limit: "20" });
    if (typeFilter) params.set("type", typeFilter);
    if (categoryFilter) params.set("categoryId", categoryFilter);

    async function load() {
      try {
        const response = await fetch(`/api/v1/sources?${params}`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) {
          setResult({ requestKey, status: "error", data: null });
          return;
        }
        setResult({ requestKey, status: "ready", data: await response.json() });
      } catch {
        if (!controller.signal.aborted) setResult({ requestKey, status: "error", data: null });
      }
    }

    void load();
    return () => controller.abort();
  }, [debouncedQuery, typeFilter, categoryFilter, page, requestKey, retryIndex]);

  async function downloadSource(source: Source) {
    setDownloadingId(source.id);
    setDownloadError(null);
    try {
      const response = await fetch(`/api/v1/sources/${source.id}/download-url`, { credentials: "include" });
      if (!response.ok) {
        setDownloadError(`No se pudo preparar la descarga de "${source.title}".`);
        return;
      }
      const reference: { downloadUrl: string } = await response.json();
      window.location.assign(reference.downloadUrl);
    } catch {
      setDownloadError(`No se pudo conectar para descargar "${source.title}".`);
    } finally {
      setDownloadingId(null);
    }
  }

  function addCreatedSource() {
    setIsCreateOpen(false);
    setRetryIndex((value) => value + 1);
  }

  const categories = catalogs?.categories ?? [];
  const categoryOptions = categories
    .map((category) => ({ value: category.id, label: categoryPath(category, categories) }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="source-library-search" className="sr-only">Buscar fuentes</label>
        <input
          id="source-library-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar fuentes por título..."
          className="w-full rounded-full border border-slate-300 bg-white px-5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
        />
        <Button onClick={() => setIsCreateOpen(true)}>+ Nueva fuente</Button>
      </div>

      <div className="grid gap-1 sm:grid-cols-2">
        <Select
          label="Tipo"
          name="source-filter-type"
          placeholder="Todos"
          options={TYPE_OPTIONS}
          onChange={(event) => setTypeFilter(event.target.value)}
        />
        <Select
          label="Categoría"
          name="source-filter-category"
          placeholder="Todas"
          options={categoryOptions}
          disabled={!catalogs}
          onChange={(event) => setCategoryFilter(event.target.value)}
        />
      </div>

      {downloadError && <p role="alert" className="text-center text-sm text-red-700">{downloadError}</p>}

      {status === "loading" && <p role="status" className="text-center">Cargando fuentes...</p>}
      {status === "error" && (
        <EmptyState
          tone="error"
          title="No se pudieron cargar las fuentes"
          description="Hubo un problema al consultar la biblioteca. Revisá tu conexión e intentá de nuevo."
          icon={<AlertIcon className="size-7" />}
          action={<Button onClick={() => setRetryIndex((value) => value + 1)}>Reintentar</Button>}
        />
      )}
      {status === "ready" && data?.items.length === 0 && (
        <EmptyState
          title={hasFilters ? "No se encontraron fuentes" : "Todavía no hay fuentes"}
          description={hasFilters ? "Probá con otra búsqueda o cambiá los filtros." : "Agregá enlaces o archivos para compartirlos con el estudio."}
          icon={<BookIcon />}
        />
      )}
      {status === "ready" && data && data.items.length > 0 && (
        <>
          <p className="text-sm text-slate-500">{data.total} {data.total === 1 ? "fuente" : "fuentes"}</p>
          <ul className="grid gap-4 md:grid-cols-2">
            {data.items.map((source) => (
              <li key={source.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-primary-light px-3 py-1 font-semibold text-primary">
                    {SOURCE_TYPE_LABELS[source.type]}
                  </span>
                  {source.issuer && <span className="text-slate-500">{source.issuer}</span>}
                </div>
                <h2 className="text-lg font-semibold text-slate-900">{source.title}</h2>
                {source.notes && <p className="text-sm text-slate-600">{source.notes}</p>}
                <div className="mt-auto flex flex-wrap gap-3">
                  {source.url && isSafeUrl(source.url) && (
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary-mid hover:underline">
                      Abrir enlace ↗
                    </a>
                  )}
                  {source.fileName && (
                    <button
                      type="button"
                      disabled={downloadingId === source.id}
                      onClick={() => void downloadSource(source)}
                      className="text-sm font-medium text-primary-mid hover:underline disabled:opacity-50"
                    >
                      {downloadingId === source.id ? "Preparando descarga..." : `Descargar ${source.fileName}`}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            limit={data.limit}
            onPageChange={(nextPage) => setPageState({ criteriaKey, page: nextPage })}
          />
        </>
      )}

      {isCreateOpen && (
        <SourceFormDialog
          onClose={() => setIsCreateOpen(false)}
          onSelect={addCreatedSource}
        />
      )}
    </div>
  );
}
