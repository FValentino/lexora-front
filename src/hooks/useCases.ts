import { usePaginatedList } from "@/hooks/usePaginatedList";
import type { CaseSummary } from "@/types/case";

export type CaseFilters = {
  page?: number;
};

export function useCases(filters: CaseFilters) {
  return usePaginatedList<CaseSummary>("/api/v1/cases", filters);
}