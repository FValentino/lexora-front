import { NextResponse, type NextRequest } from "next/server";
import { getCategories } from "@/backend/domain/categories/services/categories.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { z } from "zod";
import { errorResponse, requireSession } from "../auth/_auth-http";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);
    if (!auth.ok) {
      return auth.response;
    }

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
    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener las categorías");
  }
}