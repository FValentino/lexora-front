import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getJurisdictions } from "@/backend/domain/jurisdictions/services/jurisdictions.service";
import { apiError, requireApiPrincipal } from "../_api-http";

export async function GET(request: NextRequest) {
  const auth = await requireApiPrincipal(request);

  if (!auth.ok) return auth.response;

  try {
    const jurisdictions = await getJurisdictions();
    return NextResponse.json({ items: jurisdictions });
  } catch (error) {
    return apiError(error, "Error al obtener las jurisdicciones");
  }
}