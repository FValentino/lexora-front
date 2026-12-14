import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { listCaseDocuments } from "@/backend/features/documents/documents.service";
import { getCaseMembershipRole } from "@/backend/features/cases/services/case.service";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse } from "../../../auth/_auth-http";

type Context = {
  params: Promise<{ caseId: string }>;
};

const caseIdSchema = z.uuid();

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { caseId } = await params;
  if (!caseIdSchema.safeParse(caseId).success) {
    return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
  }

  try {
    const role = await getCaseMembershipRole(caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    const { page, limit } = parsePagination({
      page: request.nextUrl.searchParams.get("page") ?? undefined,
      limit: request.nextUrl.searchParams.get("limit") ?? undefined,
    });

    return NextResponse.json(await listCaseDocuments({ caseId, page, limit }));
  } catch (error) {
    return apiError(error, "Error al obtener los documentos del caso");
  }
}
