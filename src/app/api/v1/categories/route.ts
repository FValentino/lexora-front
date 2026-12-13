import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCategories } from "@/backend/domain/categories/services/categories.service";
import { apiError, requireApiPrincipal } from "../_api-http";

export async function GET(request: NextRequest) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  try {
    const categories = await getCategories();
    return NextResponse.json({ items: categories });
  } catch (error) {
    return apiError(error, "Error al obtener las categorías");
  }
}