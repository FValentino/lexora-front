export type CaseStatus = "abierto" | "archivado";

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  abierto: "Abierto",
  archivado: "Archivado",
};

export type CaseMemberRole = "owner" | "collaborator";

export const CASE_ROLE_LABELS: Record<CaseMemberRole, string> = {
  owner: "Propietario",
  collaborator: "Colaborador",
};

export type User = {
  id: string;
  email: string;
  fullName: string;
  isPlatformAdmin: boolean;
  active: boolean;
  createdAt: string;
};

export type CaseMember = {
  userId: string;
  user: User;
  role: CaseMemberRole;
  addedAt: string;
};

export type CaseSummary = {
  id: string;
  title: string;
  status: CaseStatus;
  myRole: CaseMemberRole;
  memberCount: number;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CaseDetail = CaseSummary & {
  description: string | null;
  owner: User;
  members: CaseMember[];
};

export type CaseInput = {
  title: string;
  description: string;
  status?: CaseStatus;
};