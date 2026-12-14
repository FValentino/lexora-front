import { NextResponse, type NextRequest } from "next/server";
import { disassociateSourceFromModel } from "@/backend/domain/models/services/model-sources.service";
import { apiError, requireApiPrincipal } from "../../../../_api-http";
import { errorResponse } from "../../../../auth/_auth-http";

type Context = {
  params: Promise<{ modelId: string; sourceId: string }>;
};

export async function DELETE(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId, sourceId } = await params;

  try {
    const result = await disassociateSourceFromModel(modelId, sourceId, auth.principal);

    if ("error" in result) {
      if (
        result.error === "MODEL_NOT_FOUND"
        || result.error === "SOURCE_NOT_FOUND"
        || result.error === "ASSOCIATION_NOT_FOUND"
      ) {
        return errorResponse(404, result.error, "Modelo, fuente o asociación no encontrados");
      }
      if (result.error === "MODEL_FORBIDDEN") {
        return errorResponse(403, result.error, "No tenés permisos para modificar las fuentes del modelo");
      }
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return apiError(error, "Error al desasociar la fuente");
  }
}