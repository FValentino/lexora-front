import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCaseMembershipRole } from "@/backend/features/cases/services/case.service";
import {
  getDocumentById,
  markDocumentAvailable,
  markDocumentDeleted,
} from "@/backend/features/documents/documents.service";
import {
  deleteStoredObject,
  storedObjectMatches,
} from "@/backend/features/documents/storage.service";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";

type Context = {
  params: Promise<{ documentId: string }>;
};

const documentIdSchema = z.uuid();
const confirmSchema = z.object({ status: z.literal("disponible") });

export async function PATCH(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { documentId } = await params;
  if (!documentIdSchema.safeParse(documentId).success) {
    return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = confirmSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const document = await getDocumentById(documentId);
    if (!document || document.status === "eliminado") {
      return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
    }

    const role = await getCaseMembershipRole(document.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");

    const uploaded = await storedObjectMatches(document.storageKey, document.id, document.sizeBytes);
    if (!uploaded) {
      return errorResponse(422, "UPLOAD_NOT_FOUND", "El archivo todavía no llegó al almacenamiento");
    }

    if (document.status === "pendiente") {
      await markDocumentAvailable(documentId);
    }

    const confirmed = await getDocumentById(documentId);
    if (!confirmed || confirmed.status !== "disponible") {
      return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
    }

    return NextResponse.json({
      id: confirmed.id,
      caseId: confirmed.caseId,
      fileName: confirmed.fileName,
      contentType: confirmed.contentType,
      sizeBytes: confirmed.sizeBytes,
      status: confirmed.status,
      uploadedBy: confirmed.uploadedBy,
      createdAt: confirmed.createdAt,
    });
  } catch (error) {
    return apiError(error, "Error al confirmar la subida");
  }
}

export async function DELETE(request: NextRequest, { params }: Context): Promise<Response> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { documentId } = await params;
  if (!documentIdSchema.safeParse(documentId).success) {
    return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  try {
    const document = await getDocumentById(documentId);
    if (!document || document.status === "eliminado") {
      return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
    }

    const role = await getCaseMembershipRole(document.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");
    if (role !== "owner" && document.uploadedBy.id !== auth.principal.userId) {
      return errorResponse(403, "FORBIDDEN", "You cannot delete this document");
    }

    await deleteStoredObject(document.storageKey, document.id);
    const deleted = await markDocumentDeleted(document.id);
    if (!deleted) return errorResponse(404, "DOCUMENT_NOT_FOUND", "Document not found");

    return new Response(null, { status: 204 });
  } catch (error) {
    return apiError(error, "Error al eliminar el documento");
  }
}
