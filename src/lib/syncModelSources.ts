import type { Source } from "@/types/source";

export async function syncModelSources(modelId: string, selected: Source[]) {
  const response = await fetch(`/api/v1/models/${modelId}/sources`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ sourceIds: selected.map((source) => source.id) }),
  });

  return response.ok;
}