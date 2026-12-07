import { NextResponse } from "next/server";
import { jurisdictions } from "@/mocks/catalogs";

export async function GET() {
  return NextResponse.json({ items: jurisdictions });
}