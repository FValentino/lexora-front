import { NextResponse } from "next/server";
import { CURRENT_USER_ID } from "@/mocks/caseUsers";
import { cases, findMyRole } from "@/mocks/cases";
import { documents } from "@/mocks/documents";

type Context = {
  params: Promise<{ documentId: string }>;
};

export async function PATCH(_request: Request, { params }: Context) {
  const { documentId } = await params;
  const document = documents.find((candidate) => candidate.id === documentId);
  const storedCase = cases.find((candidate) => candidate.id === document?.caseId);

  if (!document || !storedCase || !findMyRole(storedCase)) {
    return NextResponse.json(
      { error: { code: "DOCUMENT_NOT_FOUND", message: "Document not found" } },
      { status: 404 }
    );
  }

  document.status = "disponible";

  return NextResponse.json(document);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { documentId } = await params;
  const document = documents.find((candidate) => candidate.id === documentId);
  const storedCase = cases.find((candidate) => candidate.id === document?.caseId);
  const myRole = storedCase ? findMyRole(storedCase) : null;

  if (!document || document.status === "eliminado" || !myRole) {
    return NextResponse.json(
      { error: { code: "DOCUMENT_NOT_FOUND", message: "Document not found" } },
      { status: 404 }
    );
  }

  if (myRole !== "owner" && document.uploadedBy.id !== CURRENT_USER_ID) {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "You cannot delete this document" } },
      { status: 403 }
    );
  }

  document.status = "eliminado";

  return new Response(null, { status: 204 });
}