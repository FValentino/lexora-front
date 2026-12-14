import { AppDataSource } from "../../../shared/config/data-source";
import type { Principal } from "../../../shared/authorization/authorization.service";
import { buildVisibilityClause } from "../../../shared/utils/visibility";
import { normalizeUrl, sourceColumns } from "./source-sql";
import { decideSourceWrite, sourceIsReadable, visibleSourceMatches } from "./source-policy";

interface GetSourcesParams {
    page: number;
    limit: number;
    type?: string | undefined;
    q?: string | undefined;
    categoryId?: string | undefined;
    principal: Principal;
}

interface CreateSourceParams {
    type: string;
    title: string;
    issuer?: string | null;
    url?: string | null;
    jurisdictionId?: string | null;
    publishedAt?: string | null;
    notes?: string | null;
    visibility?: "institution" | "private";
    categoryIds?: string[];
    userId: string;
    principal: Principal;
}

interface UpdateSourceParams {
    title?: string;
    url?: string | null;
    type?: string;
}

interface PendingSourceParams {
    id: string;
    type: string;
    title: string;
    issuer?: string | null;
    url?: string | null;
    jurisdictionId?: string | null;
    publishedAt?: string | null;
    notes?: string | null;
    categoryIds?: string[];
    fileName: string;
    contentType: string;
    sizeBytes: number;
    storageKey: string;
    userId: string;
}

export async function getSources(params: GetSourcesParams) {
    const { page, limit, type, q, categoryId, principal } = params;

    const offset = (page - 1) * limit;
    const visibility = buildVisibilityClause(principal, "s", 1);
    const conditions: string[] = [visibility.sql, "s.status = 'disponible'"];
    const values: unknown[] = [...visibility.params];

    if (type) {
        values.push(type);
        conditions.push(`s.type = $${values.length}`);
    }

    if (q?.trim()) {
        values.push(`%${q.trim()}%`);
        conditions.push(`s.title ILIKE $${values.length}`);
    }

    if (categoryId) {
        values.push(categoryId);
        const categoryIdParameter = `$${values.length}`;
        conditions.push(`
            EXISTS (
                WITH RECURSIVE ancestors AS (
                    SELECT id, parent_id
                    FROM public.categories
                    WHERE id = ${categoryIdParameter}
                    UNION ALL
                    SELECT parent.id, parent.parent_id
                    FROM public.categories parent
                    INNER JOIN ancestors child ON child.parent_id = parent.id
                )
                SELECT 1
                FROM public.category_sources cs
                INNER JOIN ancestors a ON a.id = cs.category_id
                WHERE cs.source_id = s.id
            )
        `);
    }

    const whereClause = `WHERE ${conditions.join(" AND ")}`;

    const countResult = await AppDataSource.query(
        `SELECT COUNT(*)::int AS total FROM public.sources s ${whereClause}`,
        values
    );

    const total = countResult[0].total;
    const listValues = [...values, limit, offset];

    const items = await AppDataSource.query(
        `
        SELECT ${sourceColumns("s")}
        FROM public.sources s
        ${whereClause}
        ORDER BY s.created_at DESC
        LIMIT $${listValues.length - 1}
        OFFSET $${listValues.length}
        `,
        listValues
    );

    return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    };
}

export async function createPendingSource(params: PendingSourceParams) {
    const uniqueCategoryIds = [...new Set(params.categoryIds ?? [])];

    return AppDataSource.transaction(async (manager) => {
        if (uniqueCategoryIds.length > 0) {
            const categories = await manager.query(
                `SELECT id FROM public.categories WHERE id = ANY($1::uuid[])`,
                [uniqueCategoryIds],
            );
            if (categories.length !== uniqueCategoryIds.length) return { invalidCategory: true as const };
        }

        const rows = await manager.query(
            `
            INSERT INTO public.sources (
                id, type, title, issuer, url, jurisdiction_id, published_at, notes,
                visibility, created_by, storage_key, file_name, content_type, size_bytes, status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'institution', $9, $10, $11, $12, $13, 'pendiente')
            RETURNING ${sourceColumns()}
            `,
            [
                params.id,
                params.type,
                params.title,
                params.issuer ?? null,
                params.url ? normalizeUrl(params.url) : null,
                params.jurisdictionId ?? null,
                params.publishedAt ?? null,
                params.notes ?? null,
                params.userId,
                params.storageKey,
                params.fileName,
                params.contentType,
                params.sizeBytes,
            ],
        );

        if (uniqueCategoryIds.length > 0) {
            await manager.query(
                `
                INSERT INTO public.category_sources (category_id, source_id)
                SELECT category_id, $1
                FROM unnest($2::uuid[]) AS categories(category_id)
                ON CONFLICT DO NOTHING
                `,
                [params.id, uniqueCategoryIds],
            );
        }

        return { source: rows[0] };
    });
}

export async function getSourceStorageInfo(sourceId: string, principal: Principal) {
    const rows = await AppDataSource.query(
        `
        SELECT
            id,
            storage_key AS "storageKey",
            file_name AS "fileName",
            content_type AS "contentType",
            size_bytes AS "sizeBytes",
            status,
            visibility,
            created_by AS "createdBy"
        FROM public.sources
        WHERE id = $1
        `,
        [sourceId],
    );
    const source = rows[0];
    if (!source || !sourceIsReadable(principal, source)) return null;
    return source;
}

export async function getSourceStorageRecord(sourceId: string) {
    const rows = await AppDataSource.query(
        `
        SELECT
            id,
            storage_key AS "storageKey",
            file_name AS "fileName",
            content_type AS "contentType",
            size_bytes AS "sizeBytes",
            status,
            visibility,
            created_by AS "createdBy"
        FROM public.sources
        WHERE id = $1
        `,
        [sourceId],
    );
    return rows[0] ?? null;
}

export async function markSourceAvailable(sourceId: string, principal: Principal) {
    return AppDataSource.transaction(async (manager) => {
        const rows = await manager.query(
            `
            SELECT id, status, visibility, created_by AS "createdBy"
            FROM public.sources
            WHERE id = $1
            FOR UPDATE
            `,
            [sourceId],
        );
        const source = rows[0];
        if (!source) return { notFound: true as const };

        const decision = decideSourceWrite(principal, source);
        if (decision === "not_found") return { notFound: true as const };
        if (decision === "forbidden") return { forbidden: true as const };
        if (source.status === "disponible") return { alreadyAvailable: true as const };
        if (source.status !== "pendiente") return { notFound: true as const };

        const updated = await manager.query(
            `
            UPDATE public.sources
            SET status = 'disponible'
            WHERE id = $1 AND status = 'pendiente'
            RETURNING ${sourceColumns()}
            `,
            [sourceId],
        );
        return { source: updated[0] };
    });
}

export async function createSource(params: CreateSourceParams) {
    const {
        type, title, issuer, url, jurisdictionId,
        publishedAt, notes, visibility = "institution", categoryIds = [], userId, principal
    } = params;

    const normalizedUrl = url ? normalizeUrl(url) : null;
    const uniqueCategoryIds = [...new Set(categoryIds)];

    return AppDataSource.transaction(async (manager) => {
        if (uniqueCategoryIds.length > 0) {
            const categories = await manager.query(
                `SELECT id FROM public.categories WHERE id = ANY($1::uuid[])`,
                [uniqueCategoryIds]
            );

            if (categories.length !== uniqueCategoryIds.length) {
                return { invalidCategory: true as const };
            }
        }

        async function attachCategories(sourceId: string) {
            if (uniqueCategoryIds.length === 0) return;

            await manager.query(
                `
                INSERT INTO public.category_sources (category_id, source_id)
                SELECT category_id, $1
                FROM unnest($2::uuid[]) AS categories(category_id)
                ON CONFLICT DO NOTHING
                `,
                [sourceId, uniqueCategoryIds]
            );
        }

        if (normalizedUrl) {
            await manager.query(
                `SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`,
                [normalizedUrl]
            );

            const visible = buildVisibilityClause(principal, "s", 1);

            const existingSources: Array<{ id: string; url: string | null; visibility: string; createdBy: string }> = await manager.query(
                `
                SELECT ${sourceColumns("s")}
                FROM public.sources s
                WHERE s.url IS NOT NULL
                  AND s.status = 'disponible'
                  AND ${visible.sql}
                `,
                visible.params
            );

            const existing = existingSources.find((source) =>
                visibleSourceMatches(principal, source, normalizedUrl)
            );

            if (existing) {
                await attachCategories(existing.id);
                return { exists: true as const, source: existing };
            }
        }

        const result = await manager.query(
            `
            INSERT INTO public.sources (
                type, title, issuer, url, jurisdiction_id,
                published_at, notes, visibility, created_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING ${sourceColumns()}
            `,
            [
                type, title, issuer ?? null, url ?? null,
                jurisdictionId ?? null, publishedAt ?? null,
                notes ?? null, visibility, userId
            ]
        );

        await attachCategories(result[0].id);
        return result[0];
    });
}

export async function getSourceById(sourceId: string, principal: Principal) {
    const result = await AppDataSource.query(
        `
        SELECT ${sourceColumns()}
        FROM public.sources
        WHERE id = $1
        `,
        [sourceId]
    );

    const source = result[0];

    if (!source || !sourceIsReadable(principal, source)) {
        return null;
    }

    if (source.status !== "disponible") return null;

    return source;
}

export async function updateSource(sourceId: string, params: UpdateSourceParams, principal: Principal) {
    return AppDataSource.transaction(async (manager) => {
        const current = await manager.query(
            `SELECT id, visibility, created_by AS "createdBy", url FROM public.sources WHERE id = $1`,
            [sourceId]
        );

        if (current.length === 0) return null;

        const decision = decideSourceWrite(principal, current[0]);

        if (decision === "not_found") return null;
        if (decision === "forbidden") return { forbidden: true as const };

        if (params.url) {
            const normalizedUrl = normalizeUrl(params.url);

            await manager.query(
                `SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`,
                [normalizedUrl]
            );

            const visible = buildVisibilityClause(principal, "s", 2);

            const existingSources: Array<{ id: string; url: string | null; visibility: string; createdBy: string }> = await manager.query(
                `
                SELECT ${sourceColumns("s")}
                FROM public.sources s
                WHERE s.url IS NOT NULL
                  AND s.id <> $1
                  AND s.status = 'disponible'
                  AND ${visible.sql}
                `,
                [sourceId, ...visible.params]
            );

            const existing = existingSources.find((source) =>
                visibleSourceMatches(principal, source, normalizedUrl)
            );

            if (existing) {
                return { exists: true as const, source: existing };
            }
        }

        const fields: string[] = [];
        const values: unknown[] = [sourceId];

        if (params.title !== undefined) {
            values.push(params.title);
            fields.push(`title = $${values.length}`);
        }

        if (params.url !== undefined) {
            values.push(params.url);
            fields.push(`url = $${values.length}`);
        }

        if (params.type !== undefined) {
            values.push(params.type);
            fields.push(`type = $${values.length}`);
        }

        if (fields.length === 0) {
            return getSourceById(sourceId, principal);
        }

        const result = await manager.query(
            `
            UPDATE public.sources
            SET ${fields.join(", ")}
            WHERE id = $1
            RETURNING ${sourceColumns()}
            `,
            values
        );

        return result[0] ?? null;
    });
}

export async function deleteSource(sourceId: string, principal: Principal) {
    const current = await AppDataSource.query(
        `SELECT id, visibility, created_by AS "createdBy", url FROM public.sources WHERE id = $1`,
        [sourceId]
    );

    if (current.length === 0) {
        return { deleted: false };
    }

    const decision = decideSourceWrite(principal, current[0]);

    if (decision === "not_found") return { deleted: false };
    if (decision === "forbidden") return { forbidden: true as const };

    const associations = await AppDataSource.query(
        `
        SELECT 1
        FROM public.model_sources
        WHERE source_id = $1
        LIMIT 1
        `,
        [sourceId]
    );

    if (associations.length > 0) return { inUse: true };

    const result = await AppDataSource.query(
        `DELETE FROM public.sources WHERE id = $1 RETURNING id`,
        [sourceId]
    );

    return { deleted: result.length > 0 };
}
