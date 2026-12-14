import { NextResponse, type NextRequest } from "next/server";
import { deleteCategory, updateCategory } from "@/backend/domain/categories/services/categories.service";
import { updateCategorySchema } from "@/backend/domain/categories/schemas/categories.schema";
import { apiError, requireApiPrincipal } from "../../_api-http";
import { errorResponse, readJsonBody, validationError } from "../../auth/_auth-http";
import { z } from "zod";

type Context = {
  params: Promise<{ categoryId: string }>;
};

function forbidden() {
  return errorResponse(403, "FORBIDDEN", "No tenés permisos para gestionar categorías");
}

function notFound() {
  return errorResponse(404, "CATEGORY_NOT_FOUND", "Categoría no encontrada");
}

export async function PATCH(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;
  if (!auth.principal.isPlatformAdmin) return forbidden();

  const { categoryId } = await params;
  const parsedCategoryId = z.uuid().safeParse(categoryId);
  if (!parsedCategoryId.success) {
    return errorResponse(400, "INVALID_CATEGORY_ID", "ID de categoría inválido");
  }

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = updateCategorySchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const category = await updateCategory(parsedCategoryId.data, parsed.data);

    return NextResponse.json(category);
  } catch (error) {
    if (!(error instanceof Error)) return apiError(error, "Error al editar la categoría");

    if (error.message === "CATEGORY_NOT_FOUND") return notFound();
    if (error.message === "CATEGORY_NAME_ALREADY_EXISTS") {
      return errorResponse(409, error.message, "Ya existe una categoría con ese nombre");
    }

    return apiError(error, "Error al editar la categoría");
  }
}

export async function DELETE(request: NextRequest, { params }: Context): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;
  if (!auth.principal.isPlatformAdmin) return forbidden();

  const { categoryId } = await params;
  const parsedCategoryId = z.uuid().safeParse(categoryId);
  if (!parsedCategoryId.success) {
    return errorResponse(400, "INVALID_CATEGORY_ID", "ID de categoría inválido");
  }

  try {
    await deleteCategory(parsedCategoryId.data);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (!(error instanceof Error)) return apiError(error, "Error al eliminar la categoría");

    if (error.message === "CATEGORY_NOT_FOUND") return notFound();
    if (error.message === "CATEGORY_HAS_CHILDREN") {
      return errorResponse(409, error.message, "La categoría tiene subcategorías");
    }
    if (error.message === "CATEGORY_IN_USE") {
      return errorResponse(409, error.message, "La categoría está en uso por modelos o fuentes");
    }

    return apiError(error, "Error al eliminar la categoría");
  }
}
