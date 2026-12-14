import { type NextRequest } from "next/server";
import { z } from "zod";
import {
  getCaseMembershipRole,
  removeCaseMember,
} from "@/backend/features/cases/services/case.service";
import { apiError, requireApiPrincipal } from "../../../../_api-http";
import { errorResponse } from "../../../../auth/_auth-http";

type Context = {
  params: Promise<{ caseId: string; userId: string }>;
};

const paramsSchema = z.object({ caseId: z.uuid(), userId: z.uuid() });

export async function DELETE(request: NextRequest, { params }: Context): Promise<Response> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) return errorResponse(404, "CASE_MEMBER_NOT_FOUND", "Case member not found");

  try {
    const role = await getCaseMembershipRole(parsed.data.caseId, auth.principal.userId);
    if (!role) return errorResponse(404, "CASE_NOT_FOUND", "Case not found");
    if (role !== "owner") return errorResponse(403, "FORBIDDEN", "Only the owner can manage case members");

    const result = await removeCaseMember(parsed.data.caseId, parsed.data.userId);
    if (result === "owner") {
      return errorResponse(403, "CANNOT_REMOVE_OWNER", "No se puede quitar al propietario del caso");
    }
    if (result === "not-found") {
      return errorResponse(404, "CASE_MEMBER_NOT_FOUND", "No se encontró ese colaborador");
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    return apiError(error, "Error al revocar el acceso del colaborador");
  }
}
