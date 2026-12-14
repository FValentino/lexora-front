import { useEffect, useState } from "react";
import type { PaginatedResponse } from "@/types/catalog";

type ListStatus = "loading" | "ready" | "error";

type QueryParams = Record<string, string | number | undefined>;

export function usePaginatedList<T>(path: string, query: QueryParams) {
  const [data, setData] = useState<PaginatedResponse<T> | null>(null);
  const [status, setStatus] = useState<ListStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const [loadedUrl, setLoadedUrl] = useState("");

  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, String(value));
  }

  const url = `${path}?${params.toString()}`;

  useEffect(() => {
    let ignore = false;

    async function loadList() {
      try {
        const response = await fetch(url, { credentials: "include" });

        if (ignore) return;

        if (!response.ok) {
          setStatus("error");
          return;
        }

        const body: PaginatedResponse<T> = await response.json();

        if (ignore) return;

        setData(body);
        setLoadedUrl(url);
        setStatus("ready");
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    loadList();

    return () => {
      ignore = true;
    };
  }, [url, attempt]);

  function reload() {
    setAttempt((current) => current + 1);
  }

  function retry() {
    setStatus("loading");
    reload();
  }

  const isRefreshing = status === "ready" && loadedUrl !== url;

  return { data, status, isRefreshing, retry, reload };
}