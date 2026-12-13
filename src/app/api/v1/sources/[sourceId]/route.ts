import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/backend/features/auth/services/auth.service";
import { getSourceById } from "@/backend/domain/sources/services/sources.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { z } from "zod";
import { errorResponse, requireSession } from "../../auth/_auth-http";

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/v1/sources/[sourceId]">,
): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);
    if (!auth.ok) {
      return auth.response;
    }

    const { sourceId } = await context.params;
    const parsedSourceId = z.uuid().safeParse(sourceId);
    if (!parsedSourceId.success) {
      return errorResponse(400, "INVALID_SOURCE_ID", "ID de fuente inválido");
    }

    const currentUser = await getCurrentUser(auth.userId);
    const source = await getSourceById(parsedSourceId.data, {
      userId: currentUser.id,
      isPlatformAdmin: currentUser.is_platform_admin,
    });

    if (!source) {
      return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
    }

    return NextResponse.json(source);
  } catch (error) {
    if (error instanceof Error && error.message === "Usuario no encontrado") {
      return errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida");
    }

    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener la fuente");
  }
}
