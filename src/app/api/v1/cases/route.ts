import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createCase, listMyCases } from "@/backend/features/cases/services/case.service";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../_api-http";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";

const caseStatusSchema = z.enum(["abierto", "archivado"]);
const createCaseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().optional(),
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const statusValue = searchParams.get("status") || undefined;
  const status = statusValue === undefined ? undefined : caseStatusSchema.safeParse(statusValue);

  if (status && !status.success) {
    return errorResponse(422, "VALIDATION_ERROR", "El estado del caso no es válido");
  }

  const { page, limit } = parsePagination({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  try {
    const result = await listMyCases({
      userId: auth.principal.userId,
      page,
      limit,
      query: searchParams.get("q")?.trim() || undefined,
      status: status?.success ? status.data : undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error, "Error al obtener los casos");
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createCaseSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const created = await createCase({
      userId: auth.principal.userId,
      title: parsed.data.title,
      description: parsed.data.description,
    });

    if (!created) {
      return errorResponse(500, "CASE_CREATE_FAILED", "No se pudo crear el caso");
    }

    return NextResponse.json({ ...created, myRole: "owner" }, { status: 201 });
  } catch (error) {
    return apiError(error, "Error al crear el caso");
  }
}
