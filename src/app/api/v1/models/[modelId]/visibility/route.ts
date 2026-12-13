import { NextResponse } from "next/server";
import { models } from "@/mocks/models";
import type { ModelVisibility } from "@/types/model";

type Context = {
  params: Promise<{ modelId: string }>;
};

export async function PATCH(request: Request, { params }: Context) {
  const { modelId } = await params;
  const model = models.find((candidate) => candidate.id === modelId);

  if (!model) {
    return NextResponse.json(
      { error: { code: "MODEL_NOT_FOUND", message: "Model not found" } },
      { status: 404 }
    );
  }

  const { visibility }: { visibility: ModelVisibility } = await request.json();

  if (visibility !== "institution" && visibility !== "private") {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Visibility must be institution or private" } },
      { status: 400 }
    );
  }

  model.visibility = visibility;
  model.updatedAt = new Date().toISOString();

  return NextResponse.json(model);
}