import { NextResponse, type NextRequest } from "next/server";
import { apiError, requireApiPrincipal } from "../../../_api-http";
import { errorResponse } from "../../../auth/_auth-http";
import { getCategories } from "@/backend/domain/categories/services/categories.service";
import { getJurisdictions } from "@/backend/domain/jurisdictions/services/jurisdictions.service";
import { getModelById } from "@/backend/domain/models/services/models.service";
import { generateModelDocx, modelDocxFilename } from "@/lib/docx/generateModelDocx";

type Context = {
  params: Promise<{ modelId: string }>;
};

export async function GET(request: NextRequest, { params }: Context) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  const { modelId } = await params;

  try {
    const model = await getModelById(
      modelId,
      auth.principal.userId,
      auth.principal.isPlatformAdmin,
    );
    const [categories, jurisdictions] = await Promise.all([
      getCategories(),
      getJurisdictions(),
    ]);
    const categoryName = categories.find((category) => category.id === model.categoryId)?.name ?? null;
    const jurisdictionName = jurisdictions.find(
      (jurisdiction) => jurisdiction.id === model.jurisdictionId,
    )?.name ?? null;
    const buffer = await generateModelDocx({ ...model, categoryName, jurisdictionName });
    const filename = modelDocxFilename(model.title);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MODEL_NOT_FOUND") {
      return errorResponse(404, "MODEL_NOT_FOUND", "Modelo no encontrado");
    }

    return apiError(error, "No se pudo generar el documento DOCX");
  }
}
