export type CategoryKind = "rama" | "tramite" | "tipo";

export type Category = {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  kind: CategoryKind;
};

export type JurisdictionScope = "provincial" | "nacional" | "federal";

export type Jurisdiction = {
  id: string;
  name: string;
  scope: JurisdictionScope;
};

export type ListResponse<T> = {
  items: T[];
};

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
