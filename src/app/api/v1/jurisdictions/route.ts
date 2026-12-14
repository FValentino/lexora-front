import { NextResponse, type NextRequest } from "next/server";
import { getJurisdictions } from "@/backend/domain/jurisdictions/services/jurisdictions.service";
import { apiError, requireApiPrincipal } from "../_api-http";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireApiPrincipal(request);
  if (!auth.ok) return auth.response;

  try {
    const items = await getJurisdictions();
    return NextResponse.json({ items });
  } catch (error) {
    return apiError(error, "Error al obtener las jurisdicciones");
  }
}