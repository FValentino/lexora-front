import { NextResponse } from "next/server";
import { cases, findMyRole, toCaseDetail } from "@/mocks/cases";
import type { CaseInput } from "@/types/case";

type Context = {
  params: Promise<{ caseId: string }>;
};

function notFound() {
  return NextResponse.json(
    { error: { code: "CASE_NOT_FOUND", message: "Case not found" } },
    { status: 404 }
  );
}

export async function GET(_request: Request, { params }: Context) {
  const { caseId } = await params;
  const storedCase = cases.find((candidate) => candidate.id === caseId);
  const myRole = storedCase ? findMyRole(storedCase) : null;

  if (!storedCase || !myRole) return notFound();

  return NextResponse.json(toCaseDetail(storedCase, myRole));
}

export async function PATCH(request: Request, { params }: Context) {
  const { caseId } = await params;
  const storedCase = cases.find((candidate) => candidate.id === caseId);
  const myRole = storedCase ? findMyRole(storedCase) : null;

  if (!storedCase || !myRole) return notFound();

  if (myRole !== "owner") {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "Only the owner can edit this case" } },
      { status: 403 }
    );
  }

  const body: Partial<CaseInput> = await request.json();

  if (body.title !== undefined) storedCase.title = body.title;
  if (body.description !== undefined) storedCase.description = body.description || null;
  if (body.status !== undefined) storedCase.status = body.status;
  storedCase.updatedAt = new Date().toISOString();

  return NextResponse.json(toCaseDetail(storedCase, myRole));
}