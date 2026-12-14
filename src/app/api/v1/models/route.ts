import { NextResponse, type NextRequest } from "next/server";
import {
  createModel,
  getModels,
} from "@/backend/domain/models/services/models.service";
import type { ReviewStatus } from "@/backend/domain/models/services/model-query";
import { createModelSchema } from "@/backend/domain/models/schemas/models.schema";
import { parsePagination } from "@/backend/shared/utils/pagination";
import type { ModelListItem } from "@/types/model";
import type { LibraryKind } from "@/types/model";
import { apiError, requireApiPrincipal } from "../_api-http";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";
import { z } from "zod";

const REVIEW_STATUSES = [
  "borrador",
  "pendiente_revision",
  "revisado",
  "requiere_actualizacion",
] as const satisfies readonly ReviewStatus[];
const LIBRARY_KINDS = ["modelo", "tramite", "reporte"] as const satisfies readonly LibraryKind[];

const modelFiltersSchema = z.object({
  q: z.string().trim().optional(),
  categoryId: z.uuid().optional(),
  jurisdictionId: z.uuid().optional(),
  reviewStatus: z.enum(REVIEW_STATUSES).optional(),
  visibility: z.enum(["institution", "private"]).optional(),
  sort: z.enum(["relevance", "updatedAt", "createdAt", "title"]).optional(),
  libraryKind: z.enum(LIBRARY_KINDS).optional(),
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const filters = modelFiltersSchema.safeParse({
    q: searchParams.get("q") ?? undefined,
    categoryId: searchParams.get("categoryId") || undefined,
    jurisdictionId: searchParams.get("jurisdictionId") || undefined,
    reviewStatus: searchParams.get("reviewStatus") || undefined,
    visibility: searchParams.get("visibility") || undefined,
    sort: searchParams.get("sort") || undefined,
    libraryKind: searchParams.get("libraryKind") || undefined,
  });

  if (!filters.success) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Los filtros del modelo no son válidos",
      filters.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const { page, limit } = parsePagination({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  try {
    const result = await getModels({
      userId: auth.principal.userId,
      isPlatformAdmin: auth.principal.isPlatformAdmin,
      page,
      limit,
      q: filters.data.q || undefined,
      categoryId: filters.data.categoryId,
      jurisdictionId: filters.data.jurisdictionId,
      reviewStatus: filters.data.reviewStatus,
      visibility: filters.data.visibility,
      sort: filters.data.sort,
      libraryKind: filters.data.libraryKind,
    });

    const items = result.items as ModelListItem[];

    return NextResponse.json({
      items,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (error) {
    return apiError(error, "Error al obtener los modelos");
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createModelSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const model = await createModel(parsed.data, auth.principal.userId);
    return NextResponse.json(model, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_SLUG_ALREADY_EXISTS") {
      return errorResponse(409, error.message, "Ya existe un modelo con ese slug");
    }

    if (error instanceof Error && error.message === "MODEL_REFERENCE_NOT_FOUND") {
      return errorResponse(422, error.message, "La categoría o jurisdicción indicada no existe");
    }

    return apiError(error, "Error al crear el modelo");
  }
}
