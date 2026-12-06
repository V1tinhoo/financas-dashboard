import { NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/server/db";

export function GET() {
  return NextResponse.json(CATEGORIES);
}
