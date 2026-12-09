import { NextResponse } from "next/server";
import { cases, findMyRole, toCaseSummary } from "@/mocks/cases";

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