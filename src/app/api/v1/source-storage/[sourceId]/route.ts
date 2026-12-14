import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSourceStorageRecord } from "@/backend/domain/sources/services/sources.service";
import {
  isLocalStorageEnabled,
  readLocalDownload,
  storeLocalUpload,
  verifyLocalStorageToken,
} from "@/backend/features/documents/storage.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { MAX_SOURCE_FILE_SIZE } from "@/constants/sourceFiles";
import { errorResponse } from "../../auth/_auth-http";

type Context = { params: Promise<{ sourceId: string }> };

async function readBoundedBody(
  request: NextRequest,
): Promise<{ body: Buffer; tooLarge: false } | { body: null; tooLarge: true }> {
  const reader = request.body?.getReader();
  if (!reader) return { body: Buffer.alloc(0), tooLarge: false };

  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_SOURCE_FILE_SIZE) {
      await reader.cancel();
      return { body: null, tooLarge: true };
    }
    chunks.push(value);
  }
  return { body: Buffer.concat(chunks), tooLarge: false };
}

export async function PUT(request: NextRequest, { params }: Context): Promise<NextResponse> {
  if (!isLocalStorageEnabled()) return errorResponse(404, "NOT_FOUND", "Not found");

  const { sourceId } = await params;
  if (!z.uuid().safeParse(sourceId).success) return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
  const token = request.nextUrl.searchParams.get("token");
  const payload = verifyLocalStorageToken(token, sourceId, "upload");
  if (!payload) return errorResponse(403, "UPLOAD_URL_INVALID", "La referencia de carga venció o no es válida");

  try {
    await ensureDataSource();
    const source = await getSourceStorageRecord(sourceId);
    if (
      !source ||
      source.status !== "pendiente" ||
      source.contentType !== payload.contentType ||
      source.sizeBytes !== payload.sizeBytes
    ) {
      return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
    }

    const { body, tooLarge } = await readBoundedBody(request);
    if (tooLarge) return errorResponse(413, "FILE_TOO_LARGE", "El archivo supera el tamaño máximo permitido");
    const result = await storeLocalUpload({
      documentId: sourceId,
      token,
      contentType: request.headers.get("content-type"),
      body,
    });
    if (result !== "stored") return errorResponse(422, "FILE_NOT_ALLOWED", "El archivo no coincide con los datos validados");
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "No se pudo guardar el archivo");
  }
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  if (!isLocalStorageEnabled()) return errorResponse(404, "NOT_FOUND", "Not found");

  const { sourceId } = await params;
  if (!z.uuid().safeParse(sourceId).success) return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
  const token = request.nextUrl.searchParams.get("token");
  if (!verifyLocalStorageToken(token, sourceId, "download")) {
    return errorResponse(403, "DOWNLOAD_URL_INVALID", "La referencia de descarga venció o no es válida");
  }

  try {
    await ensureDataSource();
    const source = await getSourceStorageRecord(sourceId);
    if (!source || source.status !== "disponible" || !source.contentType || !source.fileName) {
      return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");
    }
    const file = await readLocalDownload({ documentId: sourceId, token });
    if (!file) return errorResponse(404, "SOURCE_NOT_FOUND", "Fuente no encontrada");

    const body = new Uint8Array(file.byteLength);
    body.set(file);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": source.contentType,
        "Content-Length": String(file.byteLength),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(source.fileName)}`,
      },
    });
  } catch (error) {
    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "No se pudo leer el archivo");
  }
}
