import { NextResponse } from "next/server";
import { categories } from "@/mocks/catalogs";

export async function GET() {
  return NextResponse.json({ items: categories });
}