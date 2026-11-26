import { NextResponse } from "next/server";
import { models } from "@/mocks/models";
import type { Model, ModelInput } from "@/types/model";
import { referencesExist } from "@/mocks/catalogs";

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
    createdAt: now,
    updatedAt: now,
  };

  models.push(newModel);

  return NextResponse.json(newModel, { status: 201 });
}