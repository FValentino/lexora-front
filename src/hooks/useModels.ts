import { usePaginatedList } from "@/hooks/usePaginatedList";
import type { ModelListItem } from "@/types/model";

export type ModelFilters = {
  q?: string;
  categoryId?: string;
  jurisdictionId?: string;
  reviewStatus?: string;
  page?: number;
};

export function useModels(filters: ModelFilters) {
  return usePaginatedList<ModelListItem>("/api/v1/models", filters);
}