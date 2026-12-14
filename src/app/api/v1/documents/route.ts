import { NextResponse, type NextRequest } from "next/server";
import { listMyDocuments } from "@/backend/features/documents/documents.service";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../_api-http";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { page, limit } = parsePagination({
    page: request.nextUrl.searchParams.get("page") ?? undefined,
    limit: request.nextUrl.searchParams.get("limit") ?? undefined,
  });

  try {
    return NextResponse.json(
      await listMyDocuments({ userId: auth.principal.userId, page, limit }),
    );
  } catch (error) {
    return apiError(error, "Error al obtener tus documentos");
  }
}
