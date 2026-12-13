import { NextResponse, type NextRequest } from "next/server";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { getCurrentUser } from "@/backend/features/auth/services/auth.service";
import { getModelById } from "@/backend/domain/models/services/models.service";
import { models } from "@/mocks/models";
import type { ModelInput } from "@/types/model";
import { referencesExist } from "@/mocks/catalogs";
import { z } from "zod";
import { errorResponse, requireSession } from "../../auth/_auth-http";

type Context = {
  params: Promise<{ modelId: string }>;
};

function notFound() {
  return NextResponse.json(
    { error: { code: "MODEL_NOT_FOUND", message: "Model not found" } },
    { status: 404 }
  );
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);

    if (!auth.ok) {
      return auth.response;
    }

    const currentUser = await getCurrentUser(auth.userId);
    const { modelId } = await params;
    const parsedModelId = z.uuid().safeParse(modelId);

    if (!parsedModelId.success) {
      return errorResponse(400, "INVALID_MODEL_ID", "ID de modelo inválido");
    }

    const model = await getModelById(parsedModelId.data, currentUser.id, currentUser.is_platform_admin);

    return NextResponse.json(model);
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_NOT_FOUND") {
      return errorResponse(404, "MODEL_NOT_FOUND", "Modelo no encontrado");
    }

    if (error instanceof Error && error.message === "Usuario no encontrado") {
      return errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida");
    }

    console.error(error);

    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener el modelo");
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const { modelId } = await params;
  const model = models.find((candidate) => candidate.id === modelId);

  if (!model) return notFound();

  const body: Partial<ModelInput> = await request.json();

  if (body.slug && models.some((other) => other.slug === body.slug && other.id !== modelId)) {
    return NextResponse.json(
      { error: { code: "MODEL_SLUG_ALREADY_EXISTS", message: "A model with that slug already exists" } },
      { status: 409 }
    );
  }

  if (!referencesExist(body.categoryId, body.jurisdictionId)) {
    return NextResponse.json(
      { error: { code: "MODEL_REFERENCE_NOT_FOUND", message: "Category or jurisdiction not found" } },
      { status: 422 }
    );
  }

  Object.assign(model, body, { updatedAt: new Date().toISOString() });

  return NextResponse.json(model);
}
