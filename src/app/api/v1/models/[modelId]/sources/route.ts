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

export async function GET(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;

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

export async function POST(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;
  const body = await readJsonBody(request);

  if (!body.ok) return body.response;

  if (
    typeof body.data !== "object"
    || body.data === null
    || !("sourceId" in body.data)
    || typeof body.data.sourceId !== "string"
  ) {
    return errorResponse(422, "VALIDATION_ERROR", "sourceId es obligatorio");
  }

  try {
    const result = await associateSourceToModel(
      modelId,
      body.data.sourceId,
      auth.principal,
    );

    if ("error" in result) {
      if (result.error === "MODEL_NOT_FOUND" || result.error === "SOURCE_NOT_FOUND") {
        return errorResponse(404, result.error, "Modelo o fuente no encontrados");
      }
      if (result.error === "MODEL_FORBIDDEN") {
        return errorResponse(403, result.error, "No tenés permisos para modificar las fuentes del modelo");
      }
      if (result.error === "SOURCE_ALREADY_ASSOCIATED") {
        return errorResponse(409, result.error, "La fuente ya está asociada al modelo");
      }
    }

    if (!("source" in result)) {
      return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al asociar la fuente");
    }

    return NextResponse.json(result.source, { status: 201 });
  } catch (error) {
    return apiError(error, "Error al asociar la fuente");
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;
  const body = await readJsonBody(request);

  if (!body.ok) return body.response;

  const parsed = z.object({ sourceIds: z.array(z.uuid()) }).safeParse(body.data);

  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", "sourceIds debe ser una lista de identificadores válidos");
  }

  try {
    const result = await replaceModelSources(modelId, parsed.data.sourceIds, auth.principal);

    if ("error" in result) {
      if (result.error === "MODEL_NOT_FOUND" || result.error === "SOURCE_NOT_FOUND") {
        return errorResponse(404, result.error, "Modelo o fuente no encontrados");
      }
      if (result.error === "MODEL_FORBIDDEN") {
        return errorResponse(403, result.error, "No tenés permisos para modificar las fuentes del modelo");
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error, "Error al actualizar las fuentes del modelo");
  }
}