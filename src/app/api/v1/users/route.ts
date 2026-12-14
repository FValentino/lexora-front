import { NextResponse, type NextRequest } from "next/server";
import { createUser, getUsers } from "@/backend/domain/users/services/users.service";
import { createUserSchema } from "@/backend/domain/users/schemas/users.schema";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { apiError, requireApiPrincipal } from "../_api-http";
import { errorResponse, readJsonBody, validationError } from "../auth/_auth-http";
import { z } from "zod";

const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  active: z.enum(["true", "false"]).optional(),
});

function forbidden() {
  return errorResponse(403, "FORBIDDEN", "No tenés permisos para gestionar usuarios");
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;
  if (!auth.principal.isPlatformAdmin) return forbidden();

  const { searchParams } = request.nextUrl;
  const filters = listQuerySchema.safeParse({
    search: searchParams.get("search") || undefined,
    active: searchParams.get("active") || undefined,
  });

  if (!filters.success) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Los filtros de usuario no son válidos",
      filters.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const { page, limit } = parsePagination({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  try {
    const { items, total } = await getUsers({
      page,
      limit,
      search: filters.data.search,
      active:
        filters.data.active === undefined
          ? undefined
          : filters.data.active === "true",
    });

    return NextResponse.json({ items, total, page, limit });
  } catch (error) {
    return apiError(error, "Error al obtener los usuarios");
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;
  if (!auth.principal.isPlatformAdmin) return forbidden();

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createUserSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const user = await createUser(parsed.data);

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "El email ya está registrado") {
      return errorResponse(409, "EMAIL_ALREADY_REGISTERED", "El email ya está registrado");
    }

    return apiError(error, "Error al crear el usuario");
  }
}
