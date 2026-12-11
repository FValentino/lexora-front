import { NextResponse } from "next/server";
import { cases, createMockCase, findMyRole, toCaseDetail, toCaseSummary } from "@/mocks/cases";
import { currentUser } from "@/mocks/caseUsers";
import type { CaseInput } from "@/types/case";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q")?.trim().toLowerCase() ?? "";
  const status = params.get("status");
  const page = Math.max(Number(params.get("page")) || 1, 1);
  const limit = Math.max(Number(params.get("limit")) || 10, 1);

  const filtered = cases.flatMap((storedCase) => {
    const myRole = findMyRole(storedCase);

    if (!myRole) return [];
    if (q && !storedCase.title.toLowerCase().includes(q)) return [];
    if (status && storedCase.status !== status) return [];

    return [toCaseSummary(storedCase, myRole)];
  });

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return NextResponse.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function POST(request: Request) {
  const body: CaseInput = await request.json();

  if (!body.title || body.title.length > 200) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid title" } },
      { status: 422 }
    );
  }

  const newCase = createMockCase({
    id: crypto.randomUUID(),
    title: body.title,
    description: body.description || null,
    owner: currentUser,
    createdAt: new Date().toISOString(),
  });

  cases.unshift(newCase);

  return NextResponse.json(toCaseDetail(newCase, "owner"), { status: 201 });
}