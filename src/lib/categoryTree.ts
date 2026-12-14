import type { Category, CategoryKind } from "@/types/catalog";

export type CategoryRow = Category & { depth: number };

export const KIND_LABELS: Record<CategoryKind, string> = {
  rama: "Rama",
  tramite: "Trámite",
  tipo: "Tipo",
};

export function flattenCategories(items: Category[]): CategoryRow[] {
  const byParent = new Map<string | null, Category[]>();

  for (const item of items) {
    const siblings = byParent.get(item.parentId) ?? [];
    siblings.push(item);
    byParent.set(item.parentId, siblings);
  }

  const rows: CategoryRow[] = [];
  const seen = new Set<string>();

  function walk(parentId: string | null, depth: number) {
    for (const item of byParent.get(parentId) ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      rows.push({ ...item, depth });
      walk(item.id, depth + 1);
    }
  }

  walk(null, 0);

  for (const item of items) {
    if (!seen.has(item.id)) {
      rows.push({ ...item, depth: 0 });
      seen.add(item.id);
    }
  }

  return rows;
}
