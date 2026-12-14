import { NextResponse, type NextRequest } from "next/server";
import { createCategory, getCategories } from "@/backend/domain/categories/services/categories.service";
import { createCategorySchema } from "@/backend/domain/categories/schemas/categories.schema";
import { apiError, requireApiPrincipal } from "../_api-http";
import { z } from "zod";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";

function forbidden() {
  return errorResponse(403, "FORBIDDEN", "No tenés permisos para gestionar categorías");
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  try {
    const searchParams = request.nextUrl.searchParams;
    const parentId = searchParams.get("parentId") || undefined;
    if (parentId && !z.uuid().safeParse(parentId).success) {
      return errorResponse(422, "VALIDATION_ERROR", "parentId must be a UUID");
    }

    const treeParam = searchParams.get("tree");
    if (treeParam !== null && treeParam !== "true" && treeParam !== "false") {
      return errorResponse(422, "VALIDATION_ERROR", "tree must be true or false");
    }

    const items = await getCategories(parentId, treeParam === "true");

    return NextResponse.json({ items });
  } catch (error) {
    return apiError(error, "Error al obtener las categorías");
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;
  if (!auth.principal.isPlatformAdmin) return forbidden();

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createCategorySchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const category = await createCategory(parsed.data);

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    if (!(error instanceof Error)) return apiError(error, "Error al crear la categoría");

    if (error.message === "CATEGORY_SLUG_ALREADY_EXISTS") {
      return errorResponse(409, error.message, "Ya existe una categoría con ese slug");
    }
    if (
      error.message === "CATEGORY_PARENT_NOT_FOUND" ||
      error.message === "MAX_DEPTH_EXCEEDED" ||
      error.message === "CATEGORY_CYCLE_DETECTED"
    ) {
      return errorResponse(422, error.message, "La categoría padre no es válida");
    }

    return apiError(error, "Error al crear la categoría");
  }
}
