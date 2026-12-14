import { NextResponse, type NextRequest } from "next/server";
import { getModelById, updateModel } from "@/backend/domain/models/services/models.service";
import { updateModelSchema } from "@/backend/domain/models/schemas/models.schema";
import { canWrite } from "@/backend/shared/authorization/authorization.service";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";
import { z } from "zod";

type Context = {
  params: Promise<{ modelId: string }>;
};

function notFound() {
  return errorResponse(404, "MODEL_NOT_FOUND", "Modelo no encontrado");
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { modelId } = await params;
  const parsedModelId = z.uuid().safeParse(modelId);
  if (!parsedModelId.success) {
    return errorResponse(400, "INVALID_MODEL_ID", "ID de modelo inválido");
  }

  try {
    const model = await getModelById(
      parsedModelId.data,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );

    const canEdit = canWrite(auth.principal, {
      visibility: model.visibility,
      ownerId: model.createdBy,
    });

    return NextResponse.json({ ...model, canEdit });
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_NOT_FOUND") return notFound();
    return apiError(error, "Error al obtener el modelo");
  }
}

export async function PATCH(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { modelId } = await params;
  const parsedModelId = z.uuid().safeParse(modelId);
  if (!parsedModelId.success) {
    return errorResponse(400, "INVALID_MODEL_ID", "ID de modelo inválido");
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = updateModelSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const model = await updateModel(
      parsedModelId.data,
      parsed.data,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );

    return NextResponse.json(model);
  } catch (error) {
    if (!(error instanceof Error)) return apiError(error, "Error al editar el modelo");

    if (error.message === "MODEL_NOT_FOUND") return notFound();
    if (error.message === "MODEL_FORBIDDEN") {
      return errorResponse(403, error.message, "No tenés permisos para editar este modelo");
    }
    if (error.message === "MODEL_SLUG_ALREADY_EXISTS") {
      return errorResponse(409, error.message, "Ya existe un modelo con ese slug");
    }
    if (error.message === "MODEL_REFERENCE_NOT_FOUND") {
      return errorResponse(422, error.message, "La categoría o jurisdicción indicada no existe");
    }

    return apiError(error, "Error al editar el modelo");
  }
}
