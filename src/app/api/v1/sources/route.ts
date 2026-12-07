import { NextResponse } from "next/server";
import { sources } from "@/mocks/sources";
import { SOURCE_TYPE_LABELS, type Source, type SourceInput } from "@/types/source";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  const items = sources.filter((source) => source.title.toLowerCase().includes(query));

  return NextResponse.json({
    data: { items, total: items.length, page: 1, limit: items.length, totalPages: 1 },
  });
}

function normalizeUrl(url: string) {
  return url.trim().toLowerCase().replace(/\/+$/, "");
}

export async function POST(request: Request) {
  const body: SourceInput = await request.json();

  if (!body.title || !(body.type in SOURCE_TYPE_LABELS)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Title and a valid type are required" } },
      { status: 400 }
    );
  }

  if (body.url) {
    const url = normalizeUrl(body.url);
    const existing = sources.find((source) => source.url !== null && normalizeUrl(source.url) === url);

    if (existing) {
      return NextResponse.json(
        { error: { code: "SOURCE_EXISTS", message: "A source with that URL already exists" }, existing },
        { status: 409 }
      );
    }
  }

  const newSource: Source = {
    id: crypto.randomUUID(),
    type: body.type,
    title: body.title,
    issuer: body.issuer ?? null,
    url: body.url ?? null,
    jurisdictionId: body.jurisdictionId ?? null,
    publishedAt: body.publishedAt ?? null,
    notes: body.notes ?? null,
    visibility: "institution",
    createdAt: new Date().toISOString(),
  };

  sources.push(newSource);

  return NextResponse.json({ data: newSource }, { status: 201 });
}