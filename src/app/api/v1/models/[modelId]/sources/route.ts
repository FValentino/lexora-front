import { NextResponse } from "next/server";
import { models } from "@/mocks/models";
import { sources, modelSources } from "@/mocks/sources";

type Context = {
  params: Promise<{ modelId: string }>;
};

function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export async function GET(_request: Request, { params }: Context) {
  const { modelId } = await params;

  if (!models.some((model) => model.id === modelId)) {
    return errorResponse("MODEL_NOT_FOUND", "Model not found", 404);
  }

  const items = modelSources
    .filter((link) => link.modelId === modelId)
    .map((link) => sources.find((source) => source.id === link.sourceId))
    .filter((source) => source !== undefined);

  return NextResponse.json({ items });
}

export async function POST(request: Request, { params }: Context) {
  const { modelId } = await params;
  const { sourceId }: { sourceId?: string } = await request.json();

  if (typeof sourceId !== "string") {
    return errorResponse("VALIDATION_ERROR", "sourceId is required", 422);
  }

  if (!models.some((model) => model.id === modelId)) {
    return errorResponse("MODEL_NOT_FOUND", "Model not found", 404);
  }

  const source = sources.find((candidate) => candidate.id === sourceId);

  if (!source) {
    return errorResponse("SOURCE_NOT_FOUND", "Source not found", 404);
  }

  if (modelSources.some((link) => link.modelId === modelId && link.sourceId === sourceId)) {
    return errorResponse("SOURCE_ALREADY_ASSOCIATED", "Source is already associated", 409);
  }

  modelSources.push({ modelId, sourceId });

  return NextResponse.json(source, { status: 201 });
}