import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSources, createSource } from "@/backend/domain/sources/services/sources.service";
import { createSourceSchema } from "@/backend/domain/sources/schemas/sources.schema";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../_api-http";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";

export async function GET(request: NextRequest) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePagination({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  try {
    const result = await getSources({
      page,
      limit,
      q: searchParams.get("q") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      principal: auth.principal,
    });

    return NextResponse.json({ data: result });
  } catch (error) {
    return apiError(error, "Error al obtener las fuentes");
  }
}

export async function POST(request: NextRequest) {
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

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    return apiError(error, "Error al crear la fuente");
  }
}