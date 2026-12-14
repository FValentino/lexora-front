"use client";

import { useEffect, useState } from "react";
import { SOURCE_TYPE_LABELS, type Source } from "@/types/source";
import SourceFormDialog from "@/components/SourceFormDialog";

type SourcesFieldProps = {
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

export default function SourcesField({ selected, onChange }: SourcesFieldProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Source[]>([]);
  const [hasError, setHasError] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/v1/sources?q=${encodeURIComponent(query.trim())}&limit=100`, {
          credentials: "include",
        });

        if (!response.ok) {
          setHasError(true);
          return;
        }

        const body: { items: Source[] } = await response.json();
        setResults(body.items);
        setHasError(false);
      } catch {
        setHasError(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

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
        Seleccioná referencias del catálogo o agregá una nueva. Se mostrarán como fuentes asociadas al modelo.
      </p>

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

      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        className="text-sm font-semibold text-accent hover:underline"
      >
        + Nueva fuente
      </button>

      {isDialogOpen && (
        <SourceFormDialog onClose={() => setIsDialogOpen(false)} onSelect={handleSourceCreated} />
      )}
    </fieldset>
  );
}