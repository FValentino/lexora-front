import { NextResponse, type NextRequest } from "next/server";
import { getSources, createSource } from "@/backend/domain/sources/services/sources.service";
import { createSourceSchema } from "@/backend/domain/sources/schemas/sources.schema";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../_api-http";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";
import { z } from "zod";

const SOURCE_TYPES = ["legislacion", "jurisprudencia", "doctrina", "link", "bibliografia"] as const;

const sourceFiltersSchema = z.object({
  type: z.enum(SOURCE_TYPES).optional(),
  q: z.string().trim().optional(),
  categoryId: z.uuid().optional(),
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const filters = sourceFiltersSchema.safeParse({
    type: searchParams.get("type") || undefined,
    q: searchParams.get("q") ?? undefined,
    categoryId: searchParams.get("categoryId") || undefined,
  });

  if (!filters.success) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Los filtros de fuente no son válidos",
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

  try {
    const result = await getSources({
      ...filters.data,
      page,
      limit,
      principal: auth.principal,
    });

    return NextResponse.json({ ...result, data: result });
  } catch (error) {
    return apiError(error, "Error al obtener las fuentes");
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createSourceSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const result = await createSource({
      ...parsed.data,
      userId: auth.principal.userId,
      principal: auth.principal,
    });

    if ("exists" in result && result.exists) {
      return errorResponse(409, "SOURCE_EXISTS", "Ya existe una fuente con esa URL", {
        existing: result.source,
      });
    }
    if ("invalidCategory" in result) {
      return errorResponse(422, "VALIDATION_ERROR", "La categoría seleccionada no existe");
    }

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    return apiError(error, "Error al crear la fuente");
  }
}
