import { NextResponse, type NextRequest } from "next/server";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { getCurrentUser } from "@/backend/features/auth/services/auth.service";
import { getModels } from "@/backend/domain/models/services/models.service";
import type { ReviewStatus } from "@/backend/domain/models/services/model-query";
import { parsePagination } from "@/backend/shared/utils/pagination";
import { z } from "zod";
import { models } from "@/mocks/models";
import type { Model, ModelInput } from "@/types/model";
import { referencesExist } from "@/mocks/catalogs";
import { errorResponse, requireSession } from "../auth/_auth-http";

const REVIEW_STATUSES = [
  "borrador",
  "pendiente_revision",
  "revisado",
  "requiere_actualizacion",
] as const satisfies readonly ReviewStatus[];

const modelFiltersSchema = z.object({
  q: z.string().trim().optional(),
  categoryId: z.uuid().optional(),
  jurisdictionId: z.uuid().optional(),
  reviewStatus: z.enum(REVIEW_STATUSES).optional(),
  visibility: z.enum(["institution", "private"]).optional(),
  sort: z.enum(["relevance", "updatedAt", "createdAt", "title"]).optional(),
});

interface ModelListRow {
  id: string;
  title: string;
  slug: string;
  summary: string;
  visibility: Model["visibility"];
  category_id: string | null;
  jurisdiction_id: string | null;
  status: Model["status"];
  created_by: string;
  created_at: string;
  updated_at: string;
}

function toModelListItem(row: ModelListRow) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    visibility: row.visibility,
    categoryId: row.category_id,
    jurisdictionId: row.jurisdiction_id,
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);

    if (!auth.ok) {
      return auth.response;
    }

    const currentUser = await getCurrentUser(auth.userId);
    const searchParams = request.nextUrl.searchParams;
    const { page, limit } = parsePagination({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const filters = modelFiltersSchema.safeParse({
      q: searchParams.get("q") ?? undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      jurisdictionId: searchParams.get("jurisdictionId") || undefined,
      reviewStatus: searchParams.get("reviewStatus") || undefined,
      visibility: searchParams.get("visibility") || undefined,
      sort: searchParams.get("sort") || undefined,
    });

    if (!filters.success) {
      return errorResponse(
        422,
        "VALIDATION_ERROR",
        "Invalid model filters",
        filters.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      );
    }

    const result = await getModels({
      userId: currentUser.id,
      isPlatformAdmin: currentUser.is_platform_admin,
      page,
      limit,
      q: filters.data.q || undefined,
      categoryId: filters.data.categoryId,
      jurisdictionId: filters.data.jurisdictionId,
      reviewStatus: filters.data.reviewStatus,
      visibility: filters.data.visibility,
      sort: filters.data.sort,
    });

    const items = (result.items as ModelListRow[]).map(toModelListItem);

    return NextResponse.json({
      items,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Usuario no encontrado") {
      return errorResponse(401, "UNAUTHORIZED", "La sesión ya no es válida");
    }

    console.error(error);

    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener los modelos");
  }
}

export async function POST(request: Request) {
  const body: ModelInput = await request.json();

  if (!body.title || !body.slug || !body.summary || !body.purpose || !body.contentMd) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Missing required fields" } },
      { status: 400 }
    );
  }

  if (models.some((model) => model.slug === body.slug)) {
    return NextResponse.json(
      { error: { code: "MODEL_SLUG_ALREADY_EXISTS", message: "A model with that slug already exists" } },
      { status: 409 }
    );
  }

  if (!referencesExist(body.categoryId, body.jurisdictionId)) {
    return NextResponse.json(
      { error: { code: "MODEL_REFERENCE_NOT_FOUND", message: "Category or jurisdiction not found" } },
      { status: 422 }
    );
  }

  const now = new Date().toISOString();

  const newModel: Model = {
    id: crypto.randomUUID(),
    title: body.title,
    slug: body.slug,
    summary: body.summary,
    purpose: body.purpose,
    contentMd: body.contentMd,
    whenToUse: body.whenToUse ?? null,
    limitations: body.limitations ?? null,
    requirements: body.requirements ?? null,
    documentation: body.documentation ?? null,
    visibility: body.visibility ?? "institution",
    categoryId: body.categoryId ?? null,
    jurisdictionId: body.jurisdictionId ?? null,
    status: "borrador",
    reviewedAt: null,
    reviewedBy: null,
    createdAt: now,
    updatedAt: now,
  };

  models.push(newModel);

  return NextResponse.json(newModel, { status: 201 });
}
