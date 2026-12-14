import type { CaseMemberRole, User } from "@/types/case";

export type DocumentStatus = "pendiente" | "disponible" | "eliminado";

export type CaseDocument = {
  id: string;
  caseId: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  status: DocumentStatus;
  uploadedBy: User;
  createdAt: string;
};

export type CaseDocumentSummary = CaseDocument & {
  caseTitle: string;
  caseRole: CaseMemberRole;
};

export type PresignedUpload = {
  documentId: string;
  uploadUrl: string;
  storageKey: string;
  expiresAt: string;
  headers: Record<string, string>;
};