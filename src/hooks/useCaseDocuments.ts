import { usePaginatedList } from "@/hooks/usePaginatedList";
import type { CaseDocument } from "@/types/document";

export function useCaseDocuments(caseId: string, page: number) {
  return usePaginatedList<CaseDocument>(`/api/v1/cases/${caseId}/documents`, { page });
}