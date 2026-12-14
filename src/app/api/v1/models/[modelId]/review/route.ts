import { NextResponse, type NextRequest } from "next/server";
import { reviewModel } from "@/backend/domain/models/services/models.service";
import { reviewModelStatusSchema } from "@/backend/domain/models/schemas/models.schema";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../../auth/_auth-http";
import { z } from "zod";

type Context = {
  params: Promise<{ modelId: string }>;
};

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

  const parsed = reviewModelStatusSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const model = await reviewModel(
      parsedModelId.data,
      parsed.data.reviewStatus,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );

    return NextResponse.json({
      status: model.status,
      reviewedAt: model.reviewedAt,
      reviewedBy: model.reviewedBy,
    });
  } catch (error) {
    if (!(error instanceof Error)) return apiError(error, "Error al actualizar el estado de revisión");

    if (error.message === "MODEL_NOT_FOUND") {
      return errorResponse(404, error.message, "Modelo no encontrado");
    }
    if (error.message === "MODEL_FORBIDDEN") {
      return errorResponse(403, error.message, "No tenés permisos para revisar este modelo");
    }

    return apiError(error, "Error al actualizar el estado de revisión");
  }
}
