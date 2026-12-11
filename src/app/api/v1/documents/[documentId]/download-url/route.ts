import { NextResponse } from "next/server";
import { cases, findMyRole } from "@/mocks/cases";
import { documents } from "@/mocks/documents";

type Context = {
  params: Promise<{ documentId: string }>;
};

const URL_LIFETIME_MS = 5 * 60 * 1000;

export async function GET(request: Request, { params }: Context) {
  const { documentId } = await params;
  const document = documents.find((candidate) => candidate.id === documentId);
  const storedCase = cases.find((candidate) => candidate.id === document?.caseId);

  if (!document || document.status !== "disponible" || !storedCase || !findMyRole(storedCase)) {
    return NextResponse.json(
      { error: { code: "DOCUMENT_NOT_FOUND", message: "Document not found" } },
      { status: 404 }
    );
  }

  const expiresAt = new Date(Date.now() + URL_LIFETIME_MS).toISOString();
  const downloadUrl = new URL(`/api/mock-storage/${documentId}`, request.url);

  downloadUrl.searchParams.set("expires", expiresAt);

  return NextResponse.json({ downloadUrl: downloadUrl.toString(), fileName: document.fileName, expiresAt });
}