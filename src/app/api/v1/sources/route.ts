import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/backend/features/auth/services/auth.service";
import { getSources } from "@/backend/domain/sources/services/sources.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { z } from "zod";
import { sources } from "@/mocks/sources";
import { SOURCE_TYPE_LABELS, type Source, type SourceInput } from "@/types/source";
import { errorResponse, requireSession } from "../auth/_auth-http";

const SOURCE_TYPES = ["legislacion", "jurisprudencia", "doctrina", "link", "bibliografia"] as const;

const sourceFiltersSchema = z.object({
  type: z.enum(SOURCE_TYPES).optional(),
  q: z.string().trim().optional(),
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);
    if (!auth.ok) {
      return auth.response;
    }

    const currentUser = await getCurrentUser(auth.userId);
    const searchParams = request.nextUrl.searchParams;
    const filters = sourceFiltersSchema.safeParse({
      type: searchParams.get("type") || undefined,
      q: searchParams.get("q") ?? undefined,
    });

    if (!filters.success) {
      return errorResponse(
        422,
        "VALIDATION_ERROR",
        "Invalid source filters",
        filters.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      );
    }

    const { page, limit } = parsePagination({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    const result = await getSources({
      ...filters.data,
      page,
      limit,
      principal: {
        userId: currentUser.id,
        isPlatformAdmin: currentUser.is_platform_admin,
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Usuario no encontrado") {
      return errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida");
    }

    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener las fuentes");
  }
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