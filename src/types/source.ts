import type { ModelVisibility } from "@/types/model";

export type SourceType = "legislacion" | "jurisprudencia" | "doctrina" | "link" | "bibliografia";

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  legislacion: "Legislación",
  jurisprudencia: "Jurisprudencia",
  doctrina: "Doctrina",
  link: "Link",
  bibliografia: "Bibliografía",
};

export type Source = {
  id: string;
  type: SourceType;
  title: string;
  issuer: string | null;
  url: string | null;
  jurisdictionId: string | null;
  publishedAt: string | null;
  notes: string | null;
  visibility: ModelVisibility;
  createdAt: string;
};

export type SourceInput = {
  type: SourceType;
  title: string;
  issuer?: string | null;
  url?: string | null;
  jurisdictionId?: string | null;
  publishedAt?: string | null;
  notes?: string | null;
};