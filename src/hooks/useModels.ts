import { usePaginatedList } from "@/hooks/usePaginatedList";
import type { Model } from "@/types/model";

export type ModelFilters = {
  q?: string;
  categoryId?: string;
  jurisdictionId?: string;
  reviewStatus?: string;
  page?: number;
};

export function useModels(filters: ModelFilters) {
  return usePaginatedList<Model>("/api/v1/models", filters);
}