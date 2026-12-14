import type { Principal, Visibility } from "../../../shared/authorization/authorization.service";
import { buildVisibilityClause } from "../../../shared/utils/visibility";
import type { LibraryKind } from "@/types/model";

export type ReviewStatus =
    | "borrador"
    | "pendiente_revision"
    | "revisado"
    | "requiere_actualizacion";

export type ModelSort = "relevance" | "updatedAt" | "createdAt" | "title";

export interface ModelListFilters {
    page: number;
    limit: number;
    q?: string;
    categoryId?: string;
    jurisdictionId?: string;
    reviewStatus?: ReviewStatus;
    visibility?: Visibility;
    sort?: ModelSort;
    libraryKind?: LibraryKind;
}

export interface ModelListSql {
    count: { text: string; values: unknown[] };
    list: { text: string; values: unknown[] };
    loggedQuery: string | undefined;
    loggedFilters: Record<string, string>;
}

export function buildModelListSql(principal: Principal, filters: ModelListFilters): ModelListSql {
    const { page, limit, q, categoryId, jurisdictionId, reviewStatus, visibility, sort, libraryKind } = filters;

    const query = q?.trim();
    const loggedFilters = {
        ...(categoryId && { categoryId }),
        ...(jurisdictionId && { jurisdictionId }),
        ...(reviewStatus && { status: reviewStatus }),
        ...(visibility && { visibility }),
        ...(sort && { sort }),
        ...(libraryKind && { libraryKind }),
    };
    const offset = (page - 1) * limit;
    const visibilityFragment = buildVisibilityClause(principal, "m", 1);

    const conditions: string[] = [visibilityFragment.sql];
    const values: unknown[] = [...visibilityFragment.params];

    if (visibility === "private") {
        conditions.push("m.visibility = 'private'");
    }

    if (visibility === "institution") {
        conditions.push("m.visibility = 'institution'");
    }

    if (reviewStatus) {
        values.push(reviewStatus);
        conditions.push(`m.status = $${values.length}`);
    }

    if (libraryKind) {
        values.push(libraryKind);
        conditions.push(`m.library_kind = $${values.length}`);
    }

    if (jurisdictionId) {
        values.push(jurisdictionId);
        conditions.push(`m.jurisdiction_id = $${values.length}`);
    }

    if (categoryId) {
        values.push(categoryId);
        conditions.push(`
            m.category_id IN (
                WITH RECURSIVE category_tree AS (
                    SELECT id
                    FROM public.categories
                    WHERE id = $${values.length}

                    UNION ALL

                    SELECT c.id
                    FROM public.categories c
                    INNER JOIN category_tree ct ON c.parent_id = ct.id
                )
                SELECT id FROM category_tree
            )
        `);
    }

    if (query) {
        values.push(query);
        conditions.push(`m.search_vector @@ plainto_tsquery('spanish', $${values.length})`);
    }

    const whereClause = conditions.join(" AND ");

    let orderClause = "m.updated_at DESC";

    if (query && (!sort || sort === "relevance")) {
        orderClause = `ts_rank(m.search_vector, plainto_tsquery('spanish', $${values.length})) DESC`;
    } else if (sort === "createdAt") {
        orderClause = "m.created_at DESC";
    } else if (sort === "title") {
        orderClause = "m.title ASC";
    } else if (sort === "updatedAt") {
        orderClause = "m.updated_at DESC";
    }

    const countQuery = `
        SELECT COUNT(*)::int AS total
        FROM public.models m
        WHERE ${whereClause}
    `;

    const listValues = [...values, limit, offset];

    const listQuery = `
        SELECT
            m.id,
            m.title,
            m.slug,
            m.summary,
            m.visibility,
            m.category_id AS "categoryId",
            m.jurisdiction_id AS "jurisdictionId",
            m.status,
            m.library_kind AS "libraryKind",
            m.template_file_name AS "templateFileName",
            m.created_by AS "createdBy",
            m.created_at AS "createdAt",
            m.updated_at AS "updatedAt"
        FROM public.models m
        WHERE ${whereClause}
        ORDER BY ${orderClause}
        LIMIT $${listValues.length - 1}
        OFFSET $${listValues.length}
    `;

    return {
        count: { text: countQuery, values },
        list: { text: listQuery, values: listValues },
        loggedQuery: query,
        loggedFilters,
    };
}

export function sourceVisibilityForModel(principal: Principal): { clause: string; params: string[] } {
    const fragment = buildVisibilityClause(principal, "s", 2);

    return { clause: fragment.sql, params: fragment.params };
}
