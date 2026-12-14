import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCaseMembershipRole } from "@/backend/features/cases/services/case.service";
import { createPendingDocument } from "@/backend/features/documents/documents.service";
import { createUploadReference } from "@/backend/features/documents/storage.service";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_SIZE, MAX_FILE_NAME_LENGTH } from "@/constants/documents";
import type { PresignedUpload } from "@/types/document";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";

const presignSchema = z.object({
  caseId: z.uuid(),
  fileName: z.string().trim().min(1).max(MAX_FILE_NAME_LENGTH),
  contentType: z.enum(ALLOWED_DOCUMENT_TYPES),
  sizeBytes: z.number().int().min(1).max(MAX_DOCUMENT_SIZE),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = presignSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const role = await getCaseMembershipRole(parsed.data.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    const documentId = randomUUID();
    const storageKey = `cases/${parsed.data.caseId}/${documentId}`;
    const reference = await createUploadReference({
      documentId,
      storageKey,
      contentType: parsed.data.contentType,
      sizeBytes: parsed.data.sizeBytes,
      requestUrl: request.url,
    });

    await createPendingDocument({
      id: documentId,
      caseId: parsed.data.caseId,
      fileName: parsed.data.fileName,
      contentType: parsed.data.contentType,
      sizeBytes: parsed.data.sizeBytes,
      uploadedBy: auth.principal.userId,
    });

    const result: PresignedUpload = {
      documentId,
      uploadUrl: reference.uploadUrl,
      storageKey: reference.storageKey,
      expiresAt: reference.expiresAt,
      headers: reference.headers,
    };

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error, "Error al preparar la subida del documento");
  }
}
