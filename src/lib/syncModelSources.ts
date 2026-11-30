import type { Source } from "@/types/source";

export async function syncModelSources(modelId: string, initial: Source[], selected: Source[]) {
  const initialIds = new Set(initial.map((source) => source.id));
  const selectedIds = new Set(selected.map((source) => source.id));

  const toAdd = selected.filter((source) => !initialIds.has(source.id));
  const toRemove = initial.filter((source) => !selectedIds.has(source.id));
  const baseUrl = `/api/v1/models/${modelId}/sources`;

  const responses = await Promise.all([
    ...toAdd.map((source) =>
      fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sourceId: source.id }),
      })
    ),
    ...toRemove.map((source) =>
      fetch(`${baseUrl}/${source.id}`, { method: "DELETE", credentials: "include" })
    ),
  ]);

  return responses.every((response) => response.ok);
}