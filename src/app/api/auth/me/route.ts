import { NextResponse } from "next/server";
import { authenticate, unauthorized } from "@/lib/server/auth";
import { findUserById } from "@/lib/server/db";

export async function GET(req: Request) {
  const userId = await authenticate(req);
  const user = userId && findUserById(userId);
  if (!user) return unauthorized();
  return NextResponse.json(user);
}
