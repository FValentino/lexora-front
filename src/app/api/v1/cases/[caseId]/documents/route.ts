import { NextResponse } from "next/server";
import { cases, findMyRole } from "@/mocks/cases";
import { findCaseDocuments } from "@/mocks/documents";

type Context = {
  params: Promise<{ caseId: string }>;
};

export async function GET(request: Request, { params }: Context) {
  const { caseId } = await params;
  const storedCase = cases.find((candidate) => candidate.id === caseId);

  if (!storedCase || !findMyRole(storedCase)) {
    return NextResponse.json(
      { error: { code: "CASE_NOT_FOUND", message: "Case not found" } },
      { status: 404 }
    );
  }

  const searchParams = new URL(request.url).searchParams;
  const page = Math.max(Number(searchParams.get("page")) || 1, 1);
  const limit = Math.max(Number(searchParams.get("limit")) || 10, 1);

  const documents = findCaseDocuments(caseId);
  const total = documents.length;
  const start = (page - 1) * limit;
  const items = documents.slice(start, start + limit);

  return NextResponse.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
}