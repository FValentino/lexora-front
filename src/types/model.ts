export type ModelVisibility = "institution" | "private";

export type ModelStatus =
  | "borrador"
  | "pendiente_revision"
  | "revisado"
  | "requiere_actualizacion";

export type Model = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  purpose: string;
  contentMd: string;
  whenToUse: string | null;
  limitations: string | null;
  requirements: string | null;
  documentation: string | null;
  visibility: ModelVisibility;
  categoryId: string | null;
  jurisdictionId: string | null;
  status: ModelStatus;
  createdAt: string;
  updatedAt: string;
};

export type ModelInput = {
  title: string;
  slug: string;
  summary: string;
  purpose: string;
  contentMd: string;
  whenToUse?: string | null;
  limitations?: string | null;
  requirements?: string | null;
  documentation?: string | null;
  categoryId?: string | null;
  jurisdictionId?: string | null;
  visibility?: ModelVisibility;
};