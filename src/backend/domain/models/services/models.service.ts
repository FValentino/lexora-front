import { AppDataSource } from "../../../shared/config/data-source";
import { Model } from "../entities/Model";
import type { Principal, Visibility } from "../../../shared/authorization/authorization.service";
import { canRead, canWrite } from "../../../shared/authorization/authorization.service";
import { buildModelListSql, sourceVisibilityForModel } from "./model-query";
import type { ModelSort, ReviewStatus } from "./model-query";
import type { LibraryKind } from "@/types/model";

interface GetModelsParams {
    userId: string;
    isPlatformAdmin: boolean;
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

interface CreateModelData {
    id?: string;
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
    visibility?: Visibility;
    categoryId?: string | null;
    jurisdictionId?: string | null;
    templateFileId?: string | null;
    templateStorageKey?: string | null;
    templateFileName?: string | null;
    templateContentType?: string | null;
    templateSizeBytes?: number | null;
}

export interface ModelTemplateMetadata {
    templateFileId: string;
    templateStorageKey: string;
    templateFileName: string;
    templateContentType: string;
    templateSizeBytes: number;
}

export interface StoredModelTemplate extends ModelTemplateMetadata {
    modelId: string;
}

interface UpdateModelData {
    title?: string;
    slug?: string;
    summary?: string;
    purpose?: string;
    contentMd?: string;
    libraryKind?: LibraryKind;
    visibility?: Visibility;
    whenToUse?: string | null;
    limitations?: string | null;
    requirements?: string | null;
    documentation?: string | null;
    categoryId?: string | null;
    jurisdictionId?: string | null;
}

const modelRepository = AppDataSource.getRepository(Model);

function toPrincipal(userId: string, isPlatformAdmin: boolean): Principal {
    return { userId, isPlatformAdmin };
}

function modelAccessResource(model: Model) {
    return { visibility: model.visibility, ownerId: model.createdBy };
}

function postgresErrorCode(error: unknown): string | undefined {
    if (typeof error !== "object" || error === null || !("driverError" in error)) {
        return undefined;
    }

    const driverError = error.driverError;
    if (
        typeof driverError !== "object" ||
        driverError === null ||
        !("code" in driverError) ||
        typeof driverError.code !== "string"
    ) {
        return undefined;
    }

    return driverError.code;
}

async function findWritableModel(modelId: string, principal: Principal): Promise<Model> {
    const model = await modelRepository.findOneBy({ id: modelId });

    if (!model) {
        throw new Error("MODEL_NOT_FOUND");
    }

    const resource = modelAccessResource(model);

    if (!canRead(principal, resource)) {
        throw new Error("MODEL_NOT_FOUND");
    }

    if (!canWrite(principal, resource)) {
        throw new Error("MODEL_FORBIDDEN");
    }

    return model;
}

export async function getModels(params: GetModelsParams) {
    const { userId, isPlatformAdmin, page, limit } = params;
    const principal = toPrincipal(userId, isPlatformAdmin);

    const sql = buildModelListSql(principal, params);

    const countResult = await AppDataSource.query(sql.count.text, sql.count.values);
    const total = countResult[0].total;

    if (sql.loggedQuery && total === 0) {
        await AppDataSource.query(
            `
            INSERT INTO public.search_logs (
                query,
                results_count,
                user_id,
                filters
            )
            VALUES ($1, $2, $3, $4::jsonb)
            `,
            [sql.loggedQuery, total, userId, JSON.stringify(sql.loggedFilters)]
        );
    }

    const items = await AppDataSource.query(sql.list.text, sql.list.values);

    return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    };
}

export async function getModelById(modelId: string, userId: string, isPlatformAdmin: boolean) {
    const principal = toPrincipal(userId, isPlatformAdmin);
    const model = await modelRepository.findOneBy({ id: modelId });

    if (!model || !canRead(principal, modelAccessResource(model))) {
        throw new Error("MODEL_NOT_FOUND");
    }

    const sourceVisibility = sourceVisibilityForModel(principal);

    const sources = await AppDataSource.query(
        `
        SELECT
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
        FROM public.model_sources ms
        INNER JOIN public.sources s ON s.id = ms.source_id
        WHERE ms.model_id = $1
          AND s.status = 'disponible'
          AND ${sourceVisibility.clause}
        ORDER BY ms.created_at DESC
        `,
        [modelId, ...sourceVisibility.params]
    );
    const reviewerRows: Array<{ fullName: string }> = model.reviewedBy
        ? await AppDataSource.query(
            `SELECT full_name AS "fullName" FROM public.users WHERE id = $1`,
            [model.reviewedBy],
        )
        : [];
    const authorRows: Array<{ fullName: string }> = model.createdBy
        ? await AppDataSource.query(
            `SELECT full_name AS "fullName" FROM public.users WHERE id = $1`,
            [model.createdBy],
        )
        : [];

    const {
        templateFileId: omittedTemplateFileId,
        templateStorageKey: omittedTemplateStorageKey,
        ...publicModel
    } = model;
    void omittedTemplateFileId;
    void omittedTemplateStorageKey;

    return {
        ...publicModel,
        reviewerName: reviewerRows[0]?.fullName ?? null,
        authorName: authorRows[0]?.fullName ?? null,
        sources
    };
}

export async function getModelTemplate(
    modelId: string,
    userId: string,
    isPlatformAdmin: boolean,
): Promise<StoredModelTemplate> {
    const principal = toPrincipal(userId, isPlatformAdmin);
    const model = await modelRepository.findOneBy({ id: modelId });

    if (!model || !canRead(principal, modelAccessResource(model))) {
        throw new Error("MODEL_NOT_FOUND");
    }
    if (
        model.libraryKind !== "tramite" ||
        !model.templateFileId ||
        !model.templateStorageKey ||
        !model.templateFileName ||
        !model.templateContentType ||
        !model.templateSizeBytes
    ) {
        throw new Error("MODEL_TEMPLATE_NOT_FOUND");
    }

    return {
        modelId: model.id,
        templateFileId: model.templateFileId,
        templateStorageKey: model.templateStorageKey,
        templateFileName: model.templateFileName,
        templateContentType: model.templateContentType,
        templateSizeBytes: model.templateSizeBytes,
    };
}

export async function createModel(data: CreateModelData, userId: string) {
    try {
        const model = modelRepository.create({
            ...data,
            createdBy: userId,
            visibility: data.visibility ?? "institution"
        });

        return await modelRepository.save(model);
    } catch (error) {
        const code = postgresErrorCode(error);
        if (code === "23505") {
            throw new Error("MODEL_SLUG_ALREADY_EXISTS");
        }

        if (code === "23503") {
            throw new Error("MODEL_REFERENCE_NOT_FOUND");
        }

        throw error;
    }
}

export async function updateModel(modelId: string, data: UpdateModelData, userId: string, isPlatformAdmin: boolean) {
    const principal = toPrincipal(userId, isPlatformAdmin);
    const model = await findWritableModel(modelId, principal);

    try {
        modelRepository.merge(model, data);
        return await modelRepository.save(model);
    } catch (error) {
        const code = postgresErrorCode(error);
        if (code === "23505") {
            throw new Error("MODEL_SLUG_ALREADY_EXISTS");
        }

        if (code === "23503") {
            throw new Error("MODEL_REFERENCE_NOT_FOUND");
        }

        throw error;
    }
}

export async function replaceModelTemplate(params: {
    modelId: string;
    userId: string;
    isPlatformAdmin: boolean;
    contentMd: string;
    template: ModelTemplateMetadata;
    modelData?: UpdateModelData;
}): Promise<Pick<Model, "templateFileId" | "templateStorageKey">> {
    const principal = toPrincipal(params.userId, params.isPlatformAdmin);
    const model = await findWritableModel(params.modelId, principal);
    if (model.libraryKind !== "tramite") throw new Error("MODEL_TEMPLATE_NOT_SUPPORTED");

    const previous = {
        templateFileId: model.templateFileId,
        templateStorageKey: model.templateStorageKey,
    };

    modelRepository.merge(model, { ...params.modelData, contentMd: params.contentMd });
    model.templateFileId = params.template.templateFileId;
    model.templateStorageKey = params.template.templateStorageKey;
    model.templateFileName = params.template.templateFileName;
    model.templateContentType = params.template.templateContentType;
    model.templateSizeBytes = params.template.templateSizeBytes;
    await modelRepository.save(model);

    return previous;
}

export async function updateModelVisibility(modelId: string, visibility: Visibility, userId: string, isPlatformAdmin: boolean) {
    const principal = toPrincipal(userId, isPlatformAdmin);
    const model = await findWritableModel(modelId, principal);

    model.visibility = visibility;

    return await modelRepository.save(model);
}

export async function reviewModel(modelId: string, reviewStatus: ReviewStatus, userId: string, isPlatformAdmin: boolean) {
    const principal = toPrincipal(userId, isPlatformAdmin);
    const model = await findWritableModel(modelId, principal);

    model.status = reviewStatus;

    if (reviewStatus === "revisado") {
        model.reviewedAt = new Date();
        model.reviewedBy = userId;
    } else {
        model.reviewedAt = null;
        model.reviewedBy = null;
    }

    return await modelRepository.save(model);
}
