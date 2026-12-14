import { NextResponse, type NextRequest } from "next/server";
import {
  associateSourceToModel,
  getModelSources,
  replaceModelSources,
} from "@/backend/domain/models/services/model-sources.service";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse, readJsonBody } from "../../../auth/_auth-http";
import { z } from "zod";

type Context = {
  params: Promise<{ modelId: string }>;
};

async function getValidModelId(params: Context["params"]) {
  const { modelId } = await params;
  const parsedModelId = z.uuid().safeParse(modelId);

  return parsedModelId.success ? parsedModelId.data : null;
}

function invalidModelId() {
  return errorResponse(400, "INVALID_MODEL_ID", "ID de modelo inválido");
}

function sourceOperationError(error: string) {
  if (error === "MODEL_NOT_FOUND" || error === "SOURCE_NOT_FOUND") {
    return errorResponse(404, error, "Modelo o fuente no encontrados");
  }
  if (error === "MODEL_FORBIDDEN") {
    return errorResponse(403, error, "No tenés permisos para modificar las fuentes del modelo");
  }
  if (error === "SOURCE_ALREADY_ASSOCIATED") {
    return errorResponse(409, error, "La fuente ya está asociada al modelo");
  }

  return null;
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const modelId = await getValidModelId(params);
  if (!modelId) return invalidModelId();

  try {
    const result = await getModelSources(modelId, auth.principal);
    if ("error" in result) {
      return errorResponse(404, "MODEL_NOT_FOUND", "Modelo no encontrado");
    }

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error, "Error al obtener las fuentes del modelo");
  }
}

export async function POST(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const modelId = await getValidModelId(params);
  if (!modelId) return invalidModelId();

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = z.object({ sourceId: z.uuid() }).safeParse(body.data);
  if (!parsed.success) {
    return errorResponse(422, "VALIDATION_ERROR", "sourceId debe ser un identificador válido");
  }

  try {
    const result = await associateSourceToModel(modelId, parsed.data.sourceId, auth.principal);
    if ("error" in result && result.error) {
      const response = sourceOperationError(result.error);
      if (response) return response;
      return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al asociar la fuente");
    }

    if (!("source" in result)) {
      return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al asociar la fuente");
    }

    return NextResponse.json(result.source, { status: 201 });
  } catch (error) {
    return apiError(error, "Error al asociar la fuente");
  }
}

export async function PATCH(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const modelId = await getValidModelId(params);
  if (!modelId) return invalidModelId();

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = z.object({ sourceIds: z.array(z.uuid()) }).safeParse(body.data);
  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", "sourceIds debe ser una lista de identificadores válidos");
  }

  try {
    const result = await replaceModelSources(modelId, parsed.data.sourceIds, auth.principal);
    if ("error" in result && result.error) {
      const response = sourceOperationError(result.error);
      if (response) return response;
      return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al actualizar las fuentes del modelo");
    }

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error, "Error al actualizar las fuentes del modelo");
  }
}
