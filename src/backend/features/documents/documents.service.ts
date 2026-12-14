import { randomUUID } from "node:crypto";
import { AppDataSource } from "@/backend/shared/config/data-source";
import type { CaseDocument } from "@/types/document";

type DocumentRow = CaseDocument & {
  storageKey: string;
};

export async function listCaseDocuments(params: {
  caseId: string;
  page: number;
  limit: number;
}) {
  const { caseId, page, limit } = params;
  const countRows = (await AppDataSource.query(
    `
    SELECT COUNT(*)::int AS total
    FROM public.documents
    WHERE case_id = $1 AND status = 'disponible'
    `,
    [caseId],
  )) as Array<{ total: number }>;
  const total = countRows[0]?.total ?? 0;
  const items = (await AppDataSource.query(
    `
    SELECT
      d.id,
      d.case_id AS "caseId",
      d.file_name AS "fileName",
      d.content_type AS "contentType",
      d.size_bytes AS "sizeBytes",
      d.status,
      d.created_at AS "createdAt",
      u.id AS "uploadedById",
      u.email AS "uploadedByEmail",
      u.full_name AS "uploadedByFullName",
      u.is_platform_admin AS "uploadedByIsPlatformAdmin",
      u.is_active AS "uploadedByActive",
      u.created_at AS "uploadedByCreatedAt"
    FROM public.documents d
    INNER JOIN public.users u ON u.id = d.uploaded_by
    WHERE d.case_id = $1 AND d.status = 'disponible'
    ORDER BY d.created_at DESC, d.id
    LIMIT $2
    OFFSET $3
    `,
    [caseId, limit, (page - 1) * limit],
  )) as Array<Record<string, unknown>>;

  return {
    items: items.map((row) => ({
      id: row.id,
      caseId: row.caseId,
      fileName: row.fileName,
      contentType: row.contentType,
      sizeBytes: row.sizeBytes,
      status: row.status,
      createdAt: row.createdAt,
      uploadedBy: {
        id: row.uploadedById,
        email: row.uploadedByEmail,
        fullName: row.uploadedByFullName,
        isPlatformAdmin: row.uploadedByIsPlatformAdmin,
        active: row.uploadedByActive,
        createdAt: row.uploadedByCreatedAt,
      },
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function listMyDocuments(params: {
  userId: string;
  page: number;
  limit: number;
}) {
  const { userId, page, limit } = params;
  const countRows = (await AppDataSource.query(
    `
    SELECT COUNT(*)::int AS total
    FROM public.documents d
    INNER JOIN public.case_members cm ON cm.case_id = d.case_id
    WHERE cm.user_id = $1 AND d.status = 'disponible'
    `,
    [userId],
  )) as Array<{ total: number }>;
  const total = countRows[0]?.total ?? 0;
  const rows = (await AppDataSource.query(
    `
    SELECT
      d.id,
      d.case_id AS "caseId",
      c.title AS "caseTitle",
      cm.member_role AS "caseRole",
      d.file_name AS "fileName",
      d.content_type AS "contentType",
      d.size_bytes AS "sizeBytes",
      d.status,
      d.created_at AS "createdAt",
      u.id AS "uploadedById",
      u.email AS "uploadedByEmail",
      u.full_name AS "uploadedByFullName",
      u.is_platform_admin AS "uploadedByIsPlatformAdmin",
      u.is_active AS "uploadedByActive",
      u.created_at AS "uploadedByCreatedAt"
    FROM public.documents d
    INNER JOIN public.cases c ON c.id = d.case_id
    INNER JOIN public.case_members cm ON cm.case_id = d.case_id
    INNER JOIN public.users u ON u.id = d.uploaded_by
    WHERE cm.user_id = $1 AND d.status = 'disponible'
    ORDER BY d.created_at DESC, d.id
    LIMIT $2
    OFFSET $3
    `,
    [userId, limit, (page - 1) * limit],
  )) as Array<Record<string, unknown>>;

  return {
    items: rows.map((row) => ({
      id: row.id,
      caseId: row.caseId,
      caseTitle: row.caseTitle,
      caseRole: row.caseRole,
      fileName: row.fileName,
      contentType: row.contentType,
      sizeBytes: row.sizeBytes,
      status: row.status,
      createdAt: row.createdAt,
      uploadedBy: {
        id: row.uploadedById,
        email: row.uploadedByEmail,
        fullName: row.uploadedByFullName,
        isPlatformAdmin: row.uploadedByIsPlatformAdmin,
        active: row.uploadedByActive,
        createdAt: row.uploadedByCreatedAt,
      },
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createPendingDocument(params: {
  id?: string;
  caseId: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedBy: string;
}) {
  const id = params.id ?? randomUUID();
  const storageKey = `cases/${params.caseId}/${id}`;

  await AppDataSource.query(
    `
    INSERT INTO public.documents (
      id, case_id, file_name, content_type, size_bytes, storage_key, status, uploaded_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, 'pendiente', $7)
    `,
    [id, params.caseId, params.fileName, params.contentType, params.sizeBytes, storageKey, params.uploadedBy],
  );

  return { id, storageKey };
}

export async function getDocumentById(documentId: string): Promise<DocumentRow | null> {
  const rows = (await AppDataSource.query(
    `
    SELECT
      d.id,
      d.case_id AS "caseId",
      d.file_name AS "fileName",
      d.content_type AS "contentType",
      d.size_bytes AS "sizeBytes",
      d.storage_key AS "storageKey",
      d.status,
      d.uploaded_by AS "uploadedById",
      d.created_at AS "createdAt",
      u.email AS "uploadedByEmail",
      u.full_name AS "uploadedByFullName",
      u.is_platform_admin AS "uploadedByIsPlatformAdmin",
      u.is_active AS "uploadedByActive",
      u.created_at AS "uploadedByCreatedAt"
    FROM public.documents d
    INNER JOIN public.users u ON u.id = d.uploaded_by
    WHERE d.id = $1
    `,
    [documentId],
  )) as Array<Record<string, unknown>>;
  const row = rows[0];

  if (!row) return null;

  return {
    id: row.id as string,
    caseId: row.caseId as string,
    fileName: row.fileName as string,
    contentType: row.contentType as string,
    sizeBytes: row.sizeBytes as number,
    storageKey: row.storageKey as string,
    status: row.status as CaseDocument["status"],
    createdAt: row.createdAt as string,
    uploadedBy: {
      id: row.uploadedById as string,
      email: row.uploadedByEmail as string,
      fullName: row.uploadedByFullName as string,
      isPlatformAdmin: row.uploadedByIsPlatformAdmin as boolean,
      active: row.uploadedByActive as boolean,
      createdAt: row.uploadedByCreatedAt as string,
    },
  };
}

export async function markDocumentAvailable(documentId: string): Promise<boolean> {
  const rows = await AppDataSource.query(
    `
    UPDATE public.documents
    SET status = 'disponible', updated_at = NOW()
    WHERE id = $1 AND status = 'pendiente'
    RETURNING id
    `,
    [documentId],
  );

  return rows.length > 0;
}

export async function markDocumentDeleted(documentId: string): Promise<boolean> {
  const rows = await AppDataSource.query(
    `
    UPDATE public.documents
    SET status = 'eliminado', updated_at = NOW()
    WHERE id = $1 AND status <> 'eliminado'
    RETURNING id
    `,
    [documentId],
  );

  return rows.length > 0;
}
