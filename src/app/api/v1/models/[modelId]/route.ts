import { NextResponse } from "next/server";
import { getModelById, updateModel } from "@/backend/domain/models/services/models.service";
import { updateModelSchema } from "@/backend/domain/models/schemas/models.schema";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";
import type { NextRequest } from "next/server";

type Context = {
  params: Promise<{ modelId: string }>;
};

function notFound() {
  return NextResponse.json(
    { error: { code: "MODEL_NOT_FOUND", message: "Model not found" } },
    { status: 404 }
  );
}

export async function GET(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;

  try {
    const model = await getModelById(
      modelId,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );

    return NextResponse.json(model);
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_NOT_FOUND") return notFound();
    return apiError(error, "Error al obtener el modelo");
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;

  const body = await readJsonBody(request);

  if (!body.ok) return body.response;

  const parsed = updateModelSchema.safeParse(body.data);

  if (!parsed.success) return validationError(parsed.error);

  try {
    const model = await updateModel(
      modelId,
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