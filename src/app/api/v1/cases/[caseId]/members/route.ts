import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  addCaseMember,
  getCaseMembershipRole,
  getCaseMembers,
} from "@/backend/features/cases/services/case.service";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../../auth/_auth-http";

type Context = {
  params: Promise<{ caseId: string }>;
};

const paramsSchema = z.object({ caseId: z.uuid() });
const addMemberSchema = z.object({ userId: z.uuid() });

export async function GET(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const parsedParams = paramsSchema.safeParse(await params);
  if (!parsedParams.success) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

  try {
    const role = await getCaseMembershipRole(parsedParams.data.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
    if (role !== "owner") return errorResponse(403, "FORBIDDEN", "Only the owner can view case member management");

    const members = await getCaseMembers(parsedParams.data.caseId);
    if (!members) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

    return NextResponse.json({ items: members });
  } catch (error) {
    return apiError(error, "Error al obtener los miembros del caso");
  }
}

export async function POST(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const parsedParams = paramsSchema.safeParse(await params);
  if (!parsedParams.success) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsedBody = addMemberSchema.safeParse(body.data);
  if (!parsedBody.success) return validationError(parsedBody.error);

  try {
    const role = await getCaseMembershipRole(parsedParams.data.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
    if (role !== "owner") return errorResponse(403, "FORBIDDEN", "Only the owner can manage case members");

    const result = await addCaseMember(
      parsedParams.data.caseId,
      parsedBody.data.userId,
      auth.principal.userId,
    );

    if (result.kind === "user-not-found") {
      return errorResponse(404, "USER_NOT_FOUND", "No se encontró un usuario activo con ese identificador");
    }

    if (result.kind === "already-member") {
      return errorResponse(409, "ALREADY_CASE_MEMBER", "El usuario ya es miembro de este caso");
    }

    return NextResponse.json(result.member, { status: 201 });
  } catch (error) {
    return apiError(error, "Error al agregar el colaborador");
  }
}
