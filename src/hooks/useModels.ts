import { useEffect, useState } from "react";
import type { PaginatedResponse } from "@/types/catalog";
import type { ModelListItem } from "@/types/model";

type ModelsStatus = "loading" | "ready" | "error";

export type ModelFilters = {
  q?: string;
  categoryId?: string;
  jurisdictionId?: string;
  reviewStatus?: string;
  page?: number;
};

export function useModels(filters: ModelFilters) {
  const [data, setData] = useState<PaginatedResponse<ModelListItem> | null>(null);
  const [status, setStatus] = useState<ModelsStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, String(value));
  }

  const queryString = params.toString();

  useEffect(() => {
    let ignore = false;

    async function loadModels() {
      try {
        const response = await fetch(`/api/v1/models?${queryString}`, { credentials: "include" });

        if (ignore) return;

        if (!response.ok) {
          setStatus("error");
          return;
        }

        const body: PaginatedResponse<ModelListItem> = await response.json();

        if (ignore) return;

        setData(body);
        setStatus("ready");
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    loadModels();

    return () => {
      ignore = true;
    };
  }, [queryString, attempt]);

  function retry() {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  return { data, status, retry };
}