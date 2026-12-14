"use client";

import { useEffect, useState } from "react";
import { SOURCE_TYPE_LABELS, type Source } from "@/types/source";
import SourceFormDialog from "@/components/SourceFormDialog";

type SourcesFieldProps = {
  categoryId: string | null;
  categoryName: string | null;
  selected: Source[];
  onChange: (sources: Source[]) => void;
};

function SourceSummary({ source }: { source: Source }) {
  return (
    <span className="text-sm">
      <span className="font-medium text-slate-900">{source.title}</span>
      <span className="block text-xs text-slate-500">{SOURCE_TYPE_LABELS[source.type]}</span>
    </span>
  );
}

export default function SourcesField({ categoryId, categoryName, selected, onChange }: SourcesFieldProps) {
  const [query, setQuery] = useState("");
  const [loadResult, setLoadResult] = useState<{
    categoryId: string;
    results: Source[];
    hasError: boolean;
  } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!categoryId) return;

    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: query.trim(),
          limit: "100",
          categoryId,
        });
        const response = await fetch(`/api/v1/sources?${params}`, { credentials: "include" });

        if (ignore) return;
        if (!response.ok) {
          setLoadResult({ categoryId, results: [], hasError: true });
          return;
        }

        const body: { items: Source[] } = await response.json();
        if (ignore) return;
        setLoadResult({ categoryId, results: body.items, hasError: false });
      } catch {
        if (!ignore) setLoadResult({ categoryId, results: [], hasError: true });
      }
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [categoryId, query]);

  const results = loadResult?.categoryId === categoryId ? loadResult.results : [];
  const hasError = loadResult?.categoryId === categoryId && loadResult.hasError;
  const selectedIds = new Set(selected.map((source) => source.id));
  const available = results.filter((source) => !selectedIds.has(source.id));

  function handleSourceCreated(source: Source) {
    if (!selectedIds.has(source.id)) {
      onChange([...selected, source]);
    }

    setIsDialogOpen(false);
  }

  return (
    <fieldset className="my-3 flex flex-col items-center gap-3">
      <legend className="mb-2 w-full text-center text-lg font-bold">Fuentes de respaldo</legend>
      <p className="w-full text-center text-sm text-slate-500">
        Las fuentes de la categoría seleccionada están disponibles para este modelo. También podés agregar una fuente nueva.
      </p>

      {!categoryId && (
        <p className="w-full text-center text-sm text-amber-700">
          Elegí una categoría para cargar o consultar sus fuentes.
        </p>
      )}
      {categoryId && categoryName && (
        <p className="w-full text-center text-xs text-slate-500">Categoría: {categoryName}</p>
      )}

      {selected.length === 0 ? (
        <p className="text-sm text-slate-500">Todavía no hay fuentes asociadas.</p>
      ) : (
        <ul className="flex w-full flex-col gap-2">
          {selected.map((source) => (
            <li key={source.id} className="flex items-center justify-between gap-3 rounded-2xl bg-primary-light px-4 py-2">
              <SourceSummary source={source} />
              <button
                type="button"
                onClick={() => onChange(selected.filter((item) => item.id !== source.id))}
                aria-label={`Quitar ${source.title}`}
                className="shrink-0 text-sm font-medium text-accent hover:underline"
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}

      <label htmlFor="source-search" className="sr-only">
        Buscar fuentes
      </label>
      <input
        id="source-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
        placeholder="Buscar fuentes por título…"
        className="w-full rounded-full border border-slate-300 bg-white p-2 text-center text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-primary-mid focus:ring-3 focus:ring-primary-mid/25"
      />

      {hasError && <p className="text-sm text-red-700">No se pudieron buscar las fuentes. Intentá de nuevo.</p>}

      {available.length > 0 && (
        <ul className="flex w-full flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-2">
          {available.map((source) => (
            <li key={source.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 hover:bg-slate-50">
              <SourceSummary source={source} />
              <button
                type="button"
                onClick={() => onChange([...selected, source])}
                aria-label={`Agregar ${source.title}`}
                className="shrink-0 text-sm font-medium text-accent hover:underline"
              >
                Agregar
              </button>
            </li>
          ))}
        </ul>
      )}
      {categoryId && !hasError && results.length === 0 && (
        <p className="text-sm text-slate-500">
          {query.trim()
            ? "No se encontraron fuentes para esa búsqueda en esta categoría."
            : "Esta categoría todavía no tiene fuentes cargadas."}
        </p>
      )}

      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        disabled={!categoryId}
        className="text-sm font-semibold text-accent hover:underline"
      >
        + Nueva fuente
      </button>

      {isDialogOpen && (
        <SourceFormDialog
          categoryId={categoryId!}
          onClose={() => setIsDialogOpen(false)}
          onSelect={handleSourceCreated}
        />
      )}
    </fieldset>
  );
}