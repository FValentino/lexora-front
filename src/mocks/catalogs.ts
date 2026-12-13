import type { Category, Jurisdiction } from "@/types/catalog";

export const categories: Category[] = [
  { id: "c0000000-0000-4000-8000-000000000001", parentId: null, name: "Laboral", slug: "laboral", kind: "rama" },
  { id: "c0000000-0000-4000-8000-000000000002", parentId: "c0000000-0000-4000-8000-000000000001", name: "Despido", slug: "despido", kind: "tramite" },
  { id: "c0000000-0000-4000-8000-000000000003", parentId: null, name: "Civil", slug: "civil", kind: "rama" },
  { id: "c0000000-0000-4000-8000-000000000004", parentId: "c0000000-0000-4000-8000-000000000003", name: "Sucesiones", slug: "sucesiones", kind: "tramite" },
  { id: "c0000000-0000-4000-8000-000000000005", parentId: null, name: "Familia", slug: "familia", kind: "rama" },
];

export const jurisdictions: Jurisdiction[] = [
  { id: "j0000000-0000-4000-8000-000000000001", name: "Nacional", scope: "nacional" },
  { id: "j0000000-0000-4000-8000-000000000002", name: "Ciudad de Buenos Aires", scope: "provincial" },
  { id: "j0000000-0000-4000-8000-000000000003", name: "Provincia de Buenos Aires", scope: "provincial" },
  { id: "j0000000-0000-4000-8000-000000000004", name: "Santa Fe", scope: "provincial" },
];

export function referencesExist(categoryId?: string | null, jurisdictionId?: string | null) {
  const categoryOk = !categoryId || categories.some((category) => category.id === categoryId);
  const jurisdictionOk = !jurisdictionId || jurisdictions.some((jurisdiction) => jurisdiction.id === jurisdictionId);
  return categoryOk && jurisdictionOk;
}