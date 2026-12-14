import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  archiveCase,
  getCaseDetail,
  getCaseMembershipRole,
  updateCase,
} from "@/backend/features/cases/services/case.service";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";

type Context = {
  params: Promise<{ caseId: string }>;
};

const caseIdSchema = z.uuid();
const updateCaseSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().optional(),
    status: z.enum(["abierto", "archivado"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0);

function isInvalidCaseId(caseId: string) {
  return !caseIdSchema.safeParse(caseId).success;
}

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { caseId } = await params;
  if (isInvalidCaseId(caseId)) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

  try {
    const myRole = await getCaseMembershipRole(caseId, auth.principal.userId);
    if (!myRole) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    const detail = await getCaseDetail(caseId);
    if (!detail) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    return NextResponse.json({ ...detail, myRole });
  } catch (error) {
    return apiError(error, "Error al obtener el caso");
  }
}

export async function PATCH(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { caseId } = await params;
  if (isInvalidCaseId(caseId)) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = updateCaseSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const myRole = await getCaseMembershipRole(caseId, auth.principal.userId);
    if (!myRole) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
    if (myRole !== "owner") return errorResponse(403, "FORBIDDEN", "Only the owner can edit this case");

    const detail = await updateCase(caseId, parsed.data);
    if (!detail) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    return NextResponse.json({ ...detail, myRole });
  } catch (error) {
    return apiError(error, "Error al actualizar el caso");
  }
}

export async function DELETE(request: NextRequest, { params }: Context): Promise<Response> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { caseId } = await params;
  if (isInvalidCaseId(caseId)) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

  try {
    const myRole = await getCaseMembershipRole(caseId, auth.principal.userId);
    if (!myRole) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
    if (myRole !== "owner") return errorResponse(403, "FORBIDDEN", "Only the owner can archive this case");

    const archived = await archiveCase(caseId);
    if (!archived) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    return new Response(null, { status: 204 });
  } catch (error) {
    return apiError(error, "Error al archivar el caso");
  }
}
