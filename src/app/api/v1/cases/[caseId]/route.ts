import { NextResponse } from "next/server";
import { cases, findMyRole, toCaseDetail } from "@/mocks/cases";

type Context = {
  params: Promise<{ caseId: string }>;
};

export async function GET(_request: Request, { params }: Context) {
  const { caseId } = await params;
  const storedCase = cases.find((candidate) => candidate.id === caseId);
  const myRole = storedCase ? findMyRole(storedCase) : null;

  if (!storedCase || !myRole) {
    return NextResponse.json(
      { error: { code: "CASE_NOT_FOUND", message: "Case not found" } },
      { status: 404 }
    );
  }

  return NextResponse.json(toCaseDetail(storedCase, myRole));
}