"use client";

import ModelCard from "@/components/ModelCard";
import EmptyState from "@/components/ui/EmptyState";
import { BookIcon } from "@/components/icons";
import { categoryPath, useCatalogs } from "@/hooks/useCatalogs";
import { useModels } from "@/hooks/useModels";

export default function ModelList() {
  const { data, status } = useModels();
  const { catalogs } = useCatalogs();

  if (status === "loading") {
    return <p role="status">Cargando modelos...</p>;
  }

  if (status === "error" || !data) {
    return (
      <EmptyState
        title="No se pudo cargar la biblioteca"
        description="Revisá tu conexión e intentá de nuevo."
        icon={<BookIcon />}
      />
    );
  }

  if (data.items.length === 0) {
    return (
      <EmptyState
        title="La biblioteca está vacía"
        description="Cuando se carguen modelos, van a aparecer acá."
        icon={<BookIcon />}
      />
    );
  }

  function categoryName(categoryId: string | null) {
    if (!catalogs) return null;
    const category = catalogs.categories.find((item) => item.id === categoryId);
    return category ? categoryPath(category, catalogs.categories) : null;
  }

  function jurisdictionName(jurisdictionId: string | null) {
    return catalogs?.jurisdictions.find((item) => item.id === jurisdictionId)?.name ?? null;
  }

  return (
    <>
      <p className="mb-3 text-sm text-slate-500">
        {data.total} {data.total === 1 ? "modelo" : "modelos"}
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
    </>
  );
}