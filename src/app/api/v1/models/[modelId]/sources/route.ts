import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/backend/features/auth/services/auth.service";
import { getModelSources } from "@/backend/domain/models/services/model-sources.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { z } from "zod";
import { models } from "@/mocks/models";
import { sources, modelSources } from "@/mocks/sources";
import { errorResponse, requireSession } from "../../../auth/_auth-http";

type Context = {
  params: Promise<{ modelId: string }>;
};

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);
    if (!auth.ok) {
      return auth.response;
    }

    const { modelId } = await params;
    const parsedModelId = z.uuid().safeParse(modelId);
    if (!parsedModelId.success) {
      return errorResponse(400, "INVALID_MODEL_ID", "ID de modelo inválido");
    }

    const user = await getCurrentUser(auth.userId);
    const result = await getModelSources(parsedModelId.data, {
      userId: user.id,
      isPlatformAdmin: user.is_platform_admin,
    });

    if ("error" in result) {
      return errorResponse(404, "MODEL_NOT_FOUND", "Modelo no encontrado");
    }

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Usuario no encontrado") {
      return errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida");
    }

    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener las fuentes del modelo");
  }
}

export async function POST(request: Request, { params }: Context) {
  const { modelId } = await params;
  const { sourceId }: { sourceId?: string } = await request.json();

  if (typeof sourceId !== "string") {
    return errorResponse(422, "VALIDATION_ERROR", "sourceId is required");
  }

  if (!models.some((model) => model.id === modelId)) {
    return errorResponse(404, "MODEL_NOT_FOUND", "Model not found");
  }

  const source = sources.find((candidate) => candidate.id === sourceId);

  if (!source) {
    return errorResponse(404, "SOURCE_NOT_FOUND", "Source not found");
  }

  if (modelSources.some((link) => link.modelId === modelId && link.sourceId === sourceId)) {
    return errorResponse(409, "SOURCE_ALREADY_ASSOCIATED", "Source is already associated");
  }

  modelSources.push({ modelId, sourceId });

  return NextResponse.json(source, { status: 201 });
}