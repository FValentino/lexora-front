export type ModelVisibility = "institution" | "private";
export type LibraryKind = "modelo" | "tramite" | "reporte";

export const LIBRARY_KIND_LABELS: Record<LibraryKind, string> = {
  modelo: "Modelo",
  tramite: "Trámite",
  reporte: "Reporte",
};

export type ModelStatus =
  | "borrador"
  | "pendiente_revision"
  | "revisado"
  | "requiere_actualizacion";

export const MODEL_STATUS_LABELS: Record<ModelStatus, string> = {
  borrador: "Borrador",
  pendiente_revision: "Pendiente de revisión",
  revisado: "Revisado",
  requiere_actualizacion: "Requiere actualización",
};

export type Model = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  purpose: string;
  contentMd: string;
  libraryKind: LibraryKind;
  templateFileName: string | null;
  templateContentType: string | null;
  templateSizeBytes: number | null;
  whenToUse: string | null;
  limitations: string | null;
  requirements: string | null;
  documentation: string | null;
  visibility: ModelVisibility;
  categoryId: string | null;
  jurisdictionId: string | null;
  status: ModelStatus;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewerName?: string | null;
  authorName: string | null;
  canEdit?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ModelListItem = Pick<
  Model,
  | "id"
  | "title"
  | "slug"
  | "summary"
  | "visibility"
  | "categoryId"
  | "jurisdictionId"
  | "status"
  | "libraryKind"
  | "templateFileName"
  | "createdAt"
  | "updatedAt"
> & {
  createdBy: string;
};

export type ModelInput = {
  title: string;
  slug: string;
  summary: string;
  purpose: string;
  contentMd: string;
  libraryKind?: LibraryKind;
  whenToUse?: string | null;
  limitations?: string | null;
  requirements?: string | null;
  documentation?: string | null;
  categoryId?: string | null;
  jurisdictionId?: string | null;
  visibility?: ModelVisibility;
};