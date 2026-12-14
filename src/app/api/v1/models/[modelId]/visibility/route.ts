import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { updateModelVisibility } from "@/backend/domain/models/services/models.service";
import { updateModelVisibilitySchema } from "@/backend/domain/models/schemas/models.schema";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../../auth/_auth-http";

type Context = {
  params: Promise<{ modelId: string }>;
};

export async function PATCH(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;

  const body = await readJsonBody(request);

  if (!body.ok) return body.response;

  const parsed = updateModelVisibilitySchema.safeParse(body.data);

  if (!parsed.success) return validationError(parsed.error);

  try {
    const model = await updateModelVisibility(
      modelId,
      parsed.data.visibility,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );

    return NextResponse.json(model);
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_NOT_FOUND") {
      return errorResponse(404, error.message, "Modelo no encontrado");
    }
    if (error instanceof Error && error.message === "MODEL_FORBIDDEN") {
      return errorResponse(403, error.message, "No tenés permisos para cambiar la visibilidad");
    }

    return apiError(error, "Error al cambiar la visibilidad del modelo");
  }
}