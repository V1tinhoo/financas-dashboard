import { NextResponse } from "next/server";
import { authenticate, unauthorized } from "@/lib/server/auth";
import { buildSummary } from "@/lib/server/db";

export async function GET(req: Request) {
  const userId = await authenticate(req);
  if (!userId) return unauthorized();
  const months = Math.min(24, Math.max(1, Number(new URL(req.url).searchParams.get("months")) || 6));
  return NextResponse.json(buildSummary(userId, months));
}
