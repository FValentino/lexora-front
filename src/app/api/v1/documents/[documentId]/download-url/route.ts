import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCaseMembershipRole } from "@/backend/features/cases/services/case.service";
import { getDocumentById } from "@/backend/features/documents/documents.service";
import { createDownloadReference } from "@/backend/features/documents/storage.service";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse } from "../../../auth/_auth-http";

type Context = {
  params: Promise<{ documentId: string }>;
};

const documentIdSchema = z.uuid();

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { documentId } = await params;
  if (!documentIdSchema.safeParse(documentId).success) {
    return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  try {
    const document = await getDocumentById(documentId);
    if (!document || document.status !== "disponible") {
      return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
    }

    const role = await getCaseMembershipRole(document.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");

    const reference = await createDownloadReference({
      documentId,
      storageKey: document.storageKey,
      fileName: document.fileName,
      contentType: document.contentType,
      requestUrl: request.url,
    });

    return NextResponse.json({
      downloadUrl: reference.downloadUrl,
      fileName: document.fileName,
      expiresAt: reference.expiresAt,
    });
  } catch (error) {
    return apiError(error, "Error al preparar la descarga");
  }
}
