import { NextResponse } from "next/server";
import { modelSources } from "@/mocks/sources";

type Context = {
  params: Promise<{ modelId: string; sourceId: string }>;
};

export async function DELETE(_request: Request, { params }: Context) {
  const { modelId, sourceId } = await params;
  const index = modelSources.findIndex((link) => link.modelId === modelId && link.sourceId === sourceId);

  if (index === -1) {
    return NextResponse.json(
      { error: { code: "ASSOCIATION_NOT_FOUND", message: "Association not found" } },
      { status: 404 }
    );
  }

  modelSources.splice(index, 1);

  return new Response(null, { status: 204 });
}