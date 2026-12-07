import { NextResponse } from "next/server";
import { models } from "@/mocks/models";
import type { Model, ModelInput } from "@/types/model";
import { categories, referencesExist } from "@/mocks/catalogs";

function categoryTreeIds(rootId: string): string[] {
  const children = categories.filter((category) => category.parentId === rootId);
  return [rootId, ...children.flatMap((child) => categoryTreeIds(child.id))];
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q")?.trim().toLowerCase() ?? "";
  const categoryId = params.get("categoryId");
  const jurisdictionId = params.get("jurisdictionId");
  const reviewStatus = params.get("reviewStatus");
  const page = Math.max(Number(params.get("page")) || 1, 1);
  const limit = Math.max(Number(params.get("limit")) || 10, 1);

  const allowedCategories = categoryId ? categoryTreeIds(categoryId) : null;
  const filtered = models.filter((model) => {
    if (q && !`${model.title} ${model.summary}`.toLowerCase().includes(q)) return false;
    if (allowedCategories && !allowedCategories.includes(model.categoryId ?? "")) return false;
    if (jurisdictionId && model.jurisdictionId !== jurisdictionId) return false;
    if (reviewStatus && model.status !== reviewStatus) return false;
    return true;
  });

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return NextResponse.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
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