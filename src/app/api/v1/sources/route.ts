import { NextResponse } from "next/server";
import { sources } from "@/mocks/sources";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  const items = sources.filter((source) => source.title.toLowerCase().includes(query));

  return NextResponse.json({
    data: { items, total: items.length, page: 1, limit: items.length, totalPages: 1 },
  });
}