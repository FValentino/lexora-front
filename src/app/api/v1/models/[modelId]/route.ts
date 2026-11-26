import { NextResponse } from "next/server";
import { models } from "@/mocks/models";
import type { ModelInput } from "@/types/model";
import { referencesExist } from "@/mocks/catalogs";

type Context = {
  params: Promise<{ modelId: string }>;
};

function notFound() {
  return NextResponse.json(
    { error: { code: "MODEL_NOT_FOUND", message: "Model not found" } },
    { status: 404 }
  );
}

export async function GET(_request: Request, { params }: Context) {
  const { modelId } = await params;
  const model = models.find((candidate) => candidate.id === modelId);

  if (!model) return notFound();

  return NextResponse.json(model);
}

export async function PATCH(request: Request, { params }: Context) {
  const { modelId } = await params;
  const model = models.find((candidate) => candidate.id === modelId);

  if (!model) return notFound();

  const body: Partial<ModelInput> = await request.json();

  if (body.slug && models.some((other) => other.slug === body.slug && other.id !== modelId)) {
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

  Object.assign(model, body, { updatedAt: new Date().toISOString() });

  return NextResponse.json(model);
}