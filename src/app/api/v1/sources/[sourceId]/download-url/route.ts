import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSourceStorageInfo } from "@/backend/domain/sources/services/sources.service";
import { createDownloadReference } from "@/backend/features/documents/storage.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse } from "../../../auth/_auth-http";

export async function GET(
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
    if (!source || source.status !== "disponible" || !source.storageKey || !source.fileName || !source.contentType) {
      return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
    }

    const reference = await createDownloadReference({
      documentId: sourceId,
      storageKey: source.storageKey,
      fileName: source.fileName,
      contentType: source.contentType,
      requestUrl: request.url,
      localStoragePath: `/api/v1/source-storage/${sourceId}`,
    });

    return NextResponse.json(reference);
  } catch (error) {
    return apiError(error, "Error al preparar la descarga de la fuente");
  }
}
