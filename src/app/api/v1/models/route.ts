import { NextResponse, type NextRequest } from "next/server";
import { getModels } from "@/backend/domain/models/services/models.service";
import type { ReviewStatus } from "@/backend/domain/models/services/model-query";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../_api-http";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";
import { createModelSchema } from "@/backend/domain/models/schemas/models.schema";
import { createModel } from "@/backend/domain/models/services/models.service";

const reviewStatuses = new Set<ReviewStatus>([
  "borrador",
  "pendiente_revision",
  "revisado",
  "requiere_actualizacion",
]);

export async function GET(request: NextRequest) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const params = new URL(request.url).searchParams;
  const rawStatus = params.get("reviewStatus") ?? undefined;

  if (rawStatus && !reviewStatuses.has(rawStatus as ReviewStatus)) {
    return errorResponse(400, "VALIDATION_ERROR", "Invalid review status filter");
  }

  const { page, limit } = parsePagination({
    page: params.get("page") ?? undefined,
    limit: params.get("limit") ?? undefined,
  });

  try {
    const result = await getModels({
      userId: auth.principal.userId,
      isPlatformAdmin: auth.principal.isPlatformAdmin,
      page,
      limit,
      q: params.get("q") ?? undefined,
      categoryId: params.get("categoryId") ?? undefined,
      jurisdictionId: params.get("jurisdictionId") ?? undefined,
      reviewStatus: rawStatus as ReviewStatus | undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error, "Error al obtener los modelos");
  }
}

export async function POST(request: NextRequest) {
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