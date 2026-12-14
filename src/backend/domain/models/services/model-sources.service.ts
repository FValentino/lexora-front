import { AppDataSource } from "../../../shared/config/data-source";
import type { Principal, Visibility } from "../../../shared/authorization/authorization.service";
import { canRead, canWrite } from "../../../shared/authorization/authorization.service";
import { buildVisibilityClause } from "../../../shared/utils/visibility";

interface ModelAccessRow {
    id: string;
    createdBy: string;
    visibility: Visibility;
    categoryId: string | null;
}

interface SourceAccessRow {
    id: string;
    createdBy: string;
    visibility: string;
    status: string;
}

const SOURCE_COLUMNS = `
    s.id,
    s.type,
    s.title,
    s.issuer,
    s.url,
    s.file_name AS "fileName",
    s.content_type AS "contentType",
    s.size_bytes AS "sizeBytes",
    s.status,
    s.jurisdiction_id AS "jurisdictionId",
    s.published_at AS "publishedAt",
    s.reviewed_at AS "reviewedAt",
    s.notes,
    s.visibility,
    s.created_by AS "createdBy",
    s.created_at AS "createdAt"
`;

async function findModelAccess(modelId: string): Promise<ModelAccessRow | null> {
    const rows = await AppDataSource.query(
        `SELECT id, created_by AS "createdBy", visibility, category_id AS "categoryId"
         FROM public.models WHERE id = $1`,
        [modelId]
    );

    return rows[0] ?? null;
}

async function findSourceAccess(sourceId: string): Promise<SourceAccessRow | null> {
    const rows = await AppDataSource.query(
        `SELECT id, created_by AS "createdBy", visibility, status FROM public.sources WHERE id = $1`,
        [sourceId]
    );

    return rows[0] ?? null;
}

function toResource(source: { createdBy: string; visibility: string }) {
    return {
        visibility: source.visibility === "private" ? "private" : "institution",
        ownerId: source.createdBy,
    } as const;
}

async function authorizeModelWrite(modelId: string, principal: Principal) {
    const model = await findModelAccess(modelId);

    if (!model) {
        return { error: "MODEL_NOT_FOUND" as const };
    }

    const resource = { visibility: model.visibility, ownerId: model.createdBy };

    if (!canRead(principal, resource)) {
        return { error: "MODEL_NOT_FOUND" as const };
    }

    if (!canWrite(principal, resource)) {
        return { error: "MODEL_FORBIDDEN" as const };
    }

    return { model };
}

export async function getModelSources(modelId: string, principal: Principal) {
    const model = await findModelAccess(modelId);

    if (!model || !canRead(principal, { visibility: model.visibility, ownerId: model.createdBy })) {
        return { error: "MODEL_NOT_FOUND" };
    }

    const sourceVisibility = buildVisibilityClause(principal, "s", 2);

    const items = await AppDataSource.query(
        `SELECT ${SOURCE_COLUMNS}
         FROM public.model_sources ms
         INNER JOIN public.sources s ON s.id = ms.source_id
         WHERE ms.model_id = $1
           AND s.status = 'disponible'
           AND ${sourceVisibility.sql}
         ORDER BY ms.created_at DESC`,
        [modelId, ...sourceVisibility.params]
    );

    return { items };
}

export async function associateSourceToModel(modelId: string, sourceId: string, principal: Principal) {
    const access = await authorizeModelWrite(modelId, principal);

    if ("error" in access) {
        return access;
    }

    const source = await findSourceAccess(sourceId);

    if (!source || !canRead(principal, toResource(source)) || source.status !== "disponible") {
        return { error: "SOURCE_NOT_FOUND" };
    }

    const result = await AppDataSource.transaction(async (manager) => {
        const inserted = await manager.query(
            `INSERT INTO public.model_sources (model_id, source_id)
             VALUES ($1, $2)
             ON CONFLICT (model_id, source_id) DO NOTHING
             RETURNING source_id`,
            [modelId, sourceId]
        );

        if (inserted.length === 0) return null;

        if (access.model.categoryId) {
            await manager.query(
                `
                INSERT INTO public.category_sources (category_id, source_id)
                VALUES ($1, $2)
                ON CONFLICT DO NOTHING
                `,
                [access.model.categoryId, sourceId]
            );
        }

        const rows = await manager.query(
            `SELECT ${SOURCE_COLUMNS} FROM public.sources s WHERE s.id = $1`,
            [sourceId]
        );
        return rows[0] ?? null;
    });

    if (!result) {
        return { error: "SOURCE_ALREADY_ASSOCIATED" };
    }

    return { source: result };
}

export async function disassociateSourceFromModel(modelId: string, sourceId: string, principal: Principal) {
    const access = await authorizeModelWrite(modelId, principal);

    if ("error" in access) {
        return access;
    }

    const source = await findSourceAccess(sourceId);

    if (!source || !canRead(principal, toResource(source))) {
        return { error: "SOURCE_NOT_FOUND" };
    }

    const result = await AppDataSource.query(
        `DELETE FROM public.model_sources
         WHERE model_id = $1 AND source_id = $2
         RETURNING model_id`,
        [modelId, sourceId]
    );

    if (result.length === 0) {
        return { error: "ASSOCIATION_NOT_FOUND" };
    }

    return { disassociated: true };
}

export async function replaceModelSources(
    modelId: string,
    sourceIds: string[],
    principal: Principal,
) {
    const uniqueSourceIds = [...new Set(sourceIds)];

    const result = await AppDataSource.transaction(async (manager) => {
        const modelRows: ModelAccessRow[] = await manager.query(
            `SELECT id, created_by AS "createdBy", visibility, category_id AS "categoryId"
             FROM public.models WHERE id = $1`,
            [modelId],
        );
        const model = modelRows[0];

        if (!model || !canRead(principal, { visibility: model.visibility, ownerId: model.createdBy })) {
            return { error: "MODEL_NOT_FOUND" as const };
        }

        if (!canWrite(principal, { visibility: model.visibility, ownerId: model.createdBy })) {
            return { error: "MODEL_FORBIDDEN" as const };
        }

        if (uniqueSourceIds.length > 0) {
            const sourceVisibility = buildVisibilityClause(principal, "s", 2);
            const visibleSources: SourceAccessRow[] = await manager.query(
                `SELECT s.id, s.created_by AS "createdBy", s.visibility, s.status
                 FROM public.sources s
                 WHERE s.id = ANY($1::uuid[])
                   AND s.status = 'disponible'
                   AND ${sourceVisibility.sql}`,
                [uniqueSourceIds, ...sourceVisibility.params],
            );

            if (visibleSources.length !== uniqueSourceIds.length) {
                return { error: "SOURCE_NOT_FOUND" as const };
            }
        }

        await manager.query(
            `DELETE FROM public.model_sources
             WHERE model_id = $1 AND NOT (source_id = ANY($2::uuid[]))`,
            [modelId, uniqueSourceIds],
        );

        for (const sourceId of uniqueSourceIds) {
            await manager.query(
                `INSERT INTO public.model_sources (model_id, source_id)
                 VALUES ($1, $2)
                 ON CONFLICT (model_id, source_id) DO NOTHING`,
                [modelId, sourceId],
            );
        }

        if (model.categoryId && uniqueSourceIds.length > 0) {
            await manager.query(
                `
                INSERT INTO public.category_sources (category_id, source_id)
                SELECT $1, source_id
                FROM unnest($2::uuid[]) AS selected_sources(source_id)
                ON CONFLICT DO NOTHING
                `,
                [model.categoryId, uniqueSourceIds],
            );
        }

        return { items: uniqueSourceIds };
    });

    if ("error" in result) {
        return result;
    }

    return getModelSources(modelId, principal);
}
