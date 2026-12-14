import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  getSourceStorageInfo,
  markSourceAvailable,
} from "@/backend/domain/sources/services/sources.service";
import { storedObjectMatches } from "@/backend/features/documents/storage.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse } from "../../../auth/_auth-http";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ sourceId: string }> },
): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;
  const { sourceId } = await context.params;
  if (!z.uuid().safeParse(sourceId).success) {
    return errorResponse(400, "INVALID_SOURCE_ID", "ID de fuente inválido");
  }

  try {
    await ensureDataSource();
    const source = await getSourceStorageInfo(sourceId, auth.principal);
    if (!source) return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
    if (source.createdBy !== auth.principal.userId && !auth.principal.isPlatformAdmin) {
      return errorResponse(403, "FORBIDDEN", "No tenés permiso para confirmar esta carga");
    }
    if (source.status === "disponible") return NextResponse.json({ status: "disponible" });
    if (!source.storageKey || !source.sizeBytes) {
      return errorResponse(422, "UPLOAD_NOT_READY", "La fuente no tiene un archivo pendiente de carga");
    }

    const matches = await storedObjectMatches(source.storageKey, sourceId, source.sizeBytes);
    if (!matches) return errorResponse(409, "UPLOAD_INCOMPLETE", "No se encontró el archivo cargado");

    const result = await markSourceAvailable(sourceId, auth.principal);
    if ("forbidden" in result) return errorResponse(403, "FORBIDDEN", "No tenés permiso para publicar esta fuente");
    if ("notFound" in result) return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
    if ("alreadyAvailable" in result) return NextResponse.json({ status: "disponible" });

    return NextResponse.json({ status: "disponible", source: result.source });
  } catch (error) {
    return apiError(error, "Error al confirmar la carga de la fuente");
  }
}
