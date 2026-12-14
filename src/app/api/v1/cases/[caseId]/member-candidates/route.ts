import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  getCaseMembershipRole,
  searchCaseMemberCandidates,
} from "@/backend/features/cases/services/case.service";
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

  const query = request.nextUrl.searchParams.get("query")?.trim() ?? "";
  if (query.length < 3 || query.length > 255) {
    return errorResponse(422, "VALIDATION_ERROR", "Escribí al menos 3 caracteres para buscar");
  }

  try {
    const role = await getCaseMembershipRole(caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
    if (role !== "owner") return errorResponse(403, "FORBIDDEN", "Only the owner can manage case members");

    const items = await searchCaseMemberCandidates(caseId, query);
    return NextResponse.json({ items });
  } catch (error) {
    return apiError(error, "Error al buscar usuarios");
  }
}
