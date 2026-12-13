import { NextResponse, type NextRequest } from "next/server";
import { getCategories } from "@/backend/domain/categories/services/categories.service";
import { apiError, requireApiPrincipal } from "../_api-http";
import { z } from "zod";
import { errorResponse } from "../auth/_auth-http";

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