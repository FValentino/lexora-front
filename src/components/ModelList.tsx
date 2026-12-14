"use client";

import { useState } from "react";
import ModelCard from "@/components/ModelCard";
import ModelSearch from "@/components/ModelSearch";
import LibraryFilters, { EMPTY_FILTERS, type LibraryFilterValues } from "@/components/LibraryFilters";
import Pagination from "@/components/Pagination";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { AlertIcon, BookIcon } from "@/components/icons";
import { categoryPath, useCatalogs } from "@/hooks/useCatalogs";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useModels } from "@/hooks/useModels";
import type { LibraryKind } from "@/types/model";

export default function ModelList({ libraryKind = "modelo" }: { libraryKind?: LibraryKind }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<LibraryFilterValues>(EMPTY_FILTERS);
  const debouncedQuery = useDebouncedValue(query.trim(), 400);

  const criteriaKey = JSON.stringify({ q: debouncedQuery, libraryKind, ...filters });
  const [pageState, setPageState] = useState({ criteriaKey, page: 1 });
  const page = pageState.criteriaKey === criteriaKey ? pageState.page : 1;

  const { data, status, retry } = useModels({ q: debouncedQuery, libraryKind, ...filters, page });
  const { catalogs } = useCatalogs();

  const hasCriteria = debouncedQuery !== "" || Object.values(filters).some(Boolean);

  function handlePageChange(nextPage: number) {
    setPageState({ criteriaKey, page: nextPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearCriteria() {
    setQuery("");
    setFilters(EMPTY_FILTERS);
  }

  function categoryName(categoryId: string | null) {
    if (!catalogs) return null;
    const category = catalogs.categories.find((item) => item.id === categoryId);
    return category ? categoryPath(category, catalogs.categories) : null;
  }

  function jurisdictionName(jurisdictionId: string | null) {
    return catalogs?.jurisdictions.find((item) => item.id === jurisdictionId)?.name ?? null;
  }

  function renderResults() {
    if (status === "loading") {
      return <p role="status">Cargando contenido...</p>;
    }

    if (status === "error" || !data) {
      return (
        <EmptyState
          tone="error"
          title="No se pudo conectar con la biblioteca"
          description="Hubo un problema al consultar esta sección. Revisá tu conexión e intentá de nuevo."
          icon={<AlertIcon className="size-7" />}
          action={<Button onClick={retry}>Reintentar</Button>}
        />
      );
    }

    if (data.items.length === 0) {
      return hasCriteria ? (
        <EmptyState
          title="No se encontraron resultados"
          description="Probá con otra búsqueda o quitá algunos filtros."
          icon={<BookIcon />}
          action={
            <button
              type="button"
              onClick={clearCriteria}
              className="text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-mid"
            >
              Limpiar búsqueda y filtros
            </button>
          }
        />
      ) : (
        <EmptyState
          title="La biblioteca está vacía"
          description={libraryKind === "modelo"
            ? "Cuando se carguen modelos, van a aparecer acá."
            : libraryKind === "tramite"
              ? "Cuando se carguen bases de trámites, van a aparecer acá."
              : "Cuando se carguen bases de reportes, van a aparecer acá."}
          icon={<BookIcon />}
        />
      );
    }

    return (
      <>
        <p className="mb-3 text-sm text-slate-500" aria-live="polite">
          {data.total} {data.total === 1 ? (libraryKind === "modelo" ? "modelo" : libraryKind === "tramite" ? "trámite" : "reporte") :
            (libraryKind === "modelo" ? "modelos" : libraryKind === "tramite" ? "trámites" : "reportes")}
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((model) => (
            <li key={model.id}>
              <ModelCard
                model={model}
                categoryName={categoryName(model.categoryId)}
                jurisdictionName={jurisdictionName(model.jurisdictionId)}
              />
            </li>
          ))}
        </ul>
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          limit={data.limit}
          onPageChange={handlePageChange}
        />
      </>
    );
  }

  return (
    <>
      <ModelSearch value={query} onChange={setQuery} />
      <LibraryFilters values={filters} catalogs={catalogs} onChange={setFilters} />
      {renderResults()}
    </>
  );
}