import { useEffect, useState } from "react";
import type { PaginatedResponse } from "@/types/catalog";
import type { Model } from "@/types/model";

type ModelsStatus = "loading" | "ready" | "error";

export function useModels() {
  const [data, setData] = useState<PaginatedResponse<Model> | null>(null);
  const [status, setStatus] = useState<ModelsStatus>("loading");

  useEffect(() => {
    async function loadModels() {
      try {
        const response = await fetch("/api/v1/models", { credentials: "include" });

        if (!response.ok) {
          setStatus("error");
          return;
        }

        setData(await response.json());
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    }

    loadModels();
  }, []);

  return { data, status };
}