import { NextResponse, type NextRequest } from "next/server";
import { getJurisdictions } from "@/backend/domain/jurisdictions/services/jurisdictions.service";
import { ensureDataSource } from "@/backend/shared/config/ensure-data-source";
import { errorResponse, requireSession } from "../auth/_auth-http";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await ensureDataSource();

    const auth = await requireSession(request);
    if (!auth.ok) {
      return auth.response;
    }

    const items = await getJurisdictions();

    return NextResponse.json({ items });
  } catch (error) {
    console.error(error);
    return errorResponse(500, "INTERNAL_SERVER_ERROR", "Error al obtener las jurisdicciones");
  }
}