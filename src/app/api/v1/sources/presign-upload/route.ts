import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createPendingSource } from "@/backend/domain/sources/services/sources.service";
import { sourceUrlSchema } from "@/backend/domain/sources/schemas/sources.schema";
import { createUploadReference } from "@/backend/features/documents/storage.service";
import { ALLOWED_SOURCE_FILE_TYPES, MAX_SOURCE_FILE_NAME_LENGTH, MAX_SOURCE_FILE_SIZE } from "@/constants/sourceFiles";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";

const sourceTypes = ["legislacion", "jurisprudencia", "doctrina", "link", "bibliografia"] as const;
const presignSchema = z.object({
  type: z.enum(sourceTypes),
  title: z.string().trim().min(1).max(300),
  issuer: z.string().max(200).nullable().optional(),
  url: sourceUrlSchema.nullable().optional(),
  jurisdictionId: z.uuid().nullable().optional(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  notes: z.string().nullable().optional(),
  categoryIds: z.array(z.uuid()).max(50).optional(),
  fileName: z.string().trim().min(1).max(MAX_SOURCE_FILE_NAME_LENGTH),
  contentType: z.enum(ALLOWED_SOURCE_FILE_TYPES),
  sizeBytes: z.number().int().min(1).max(MAX_SOURCE_FILE_SIZE),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = presignSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const sourceId = randomUUID();
    const storageKey = `library/sources/${sourceId}`;
    const reference = await createUploadReference({
      documentId: sourceId,
      storageKey,
      contentType: parsed.data.contentType,
      sizeBytes: parsed.data.sizeBytes,
      requestUrl: request.url,
      localStoragePath: `/api/v1/source-storage/${sourceId}`,
    });

    const created = await createPendingSource({
      ...parsed.data,
      id: sourceId,
      storageKey,
      userId: auth.principal.userId,
    });

    if ("invalidCategory" in created) {
      return errorResponse(422, "VALIDATION_ERROR", "Una de las categorías seleccionadas no existe");
    }

    return NextResponse.json({
      sourceId,
      source: created.source,
      uploadUrl: reference.uploadUrl,
      storageKey: reference.storageKey,
      expiresAt: reference.expiresAt,
      headers: reference.headers,
    });
  } catch (error) {
    return apiError(error, "Error al preparar la carga de la fuente");
  }
}
