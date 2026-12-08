import { useEffect, useState } from "react";
import type { Category, Jurisdiction, ListResponse } from "@/types/catalog";

export type Catalogs = {
  categories: Category[];
  jurisdictions: Jurisdiction[];
};

export function useCatalogs() {
  const [catalogs, setCatalogs] = useState<Catalogs | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    async function loadCatalogs() {
      try {
        const [categoriesResponse, jurisdictionsResponse] = await Promise.all([
          fetch("/api/v1/categories", { credentials: "include" }),
          fetch("/api/v1/jurisdictions", { credentials: "include" }),
        ]);

        if (!categoriesResponse.ok || !jurisdictionsResponse.ok) {
          setHasError(true);
          return;
        }

        const categories: ListResponse<Category> = await categoriesResponse.json();
        const jurisdictions: ListResponse<Jurisdiction> = await jurisdictionsResponse.json();

        setCatalogs({ categories: categories.items, jurisdictions: jurisdictions.items });
      } catch {
        setHasError(true);
      }
    }

    loadCatalogs();
  }, []);

  return { catalogs, hasError };
}

export function categoryPath(category: Category, all: Category[]): string {
  const parent = all.find((candidate) => candidate.id === category.parentId);
  return parent ? `${categoryPath(parent, all)} › ${category.name}` : category.name;
}