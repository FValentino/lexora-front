import { NextResponse } from "next/server";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_SIZE } from "@/lib/documentValidation";
import { cases, findMyRole } from "@/mocks/cases";
import { currentUser } from "@/mocks/caseUsers";
import { documents } from "@/mocks/documents";
import type { PresignedUpload } from "@/types/document";

type PresignBody = {
  caseId: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
};

const URL_LIFETIME_MS = 5 * 60 * 1000;

export async function POST(request: Request) {
  const body: PresignBody = await request.json();
  const storedCase = cases.find((candidate) => candidate.id === body.caseId);

  if (!storedCase || !findMyRole(storedCase)) {
    return NextResponse.json(
      { error: { code: "CASE_NOT_FOUND", message: "Case not found" } },
      { status: 404 }
    );
  }

  if (!ALLOWED_DOCUMENT_TYPES.includes(body.contentType) || body.sizeBytes > MAX_DOCUMENT_SIZE) {
    return NextResponse.json(
      { error: { code: "FILE_NOT_ALLOWED", message: "File type or size is not allowed" } },
      { status: 422 }
    );
  }

  const documentId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + URL_LIFETIME_MS).toISOString();
  const uploadUrl = new URL(`/api/mock-storage/${documentId}`, request.url);

  uploadUrl.searchParams.set("expires", expiresAt);

  documents.unshift({
    id: documentId,
    caseId: body.caseId,
    fileName: body.fileName,
    contentType: body.contentType,
    sizeBytes: body.sizeBytes,
    status: "pendiente",
    uploadedBy: currentUser,
    createdAt: new Date().toISOString(),
  });

  const presignedUpload: PresignedUpload = {
    documentId,
    uploadUrl: uploadUrl.toString(),
    storageKey: `cases/${body.caseId}/${documentId}`,
    expiresAt,
    headers: { "Content-Type": body.contentType },
  };

  return NextResponse.json(presignedUpload);
}