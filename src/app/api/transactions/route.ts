import { NextResponse } from "next/server";
import { authenticate, error, parseTransaction, unauthorized } from "@/lib/server/auth";
import { insertTransaction, listTransactions } from "@/lib/server/db";
import type { TransactionType } from "@/lib/types";

export async function GET(req: Request) {
  const userId = await authenticate(req);
  if (!userId) return unauthorized();
  const p = new URL(req.url).searchParams;
  return NextResponse.json(
    listTransactions(userId, {
      type: (p.get("type") as TransactionType) || undefined,
      category: p.get("category") || undefined,
      month: p.get("month") || undefined,
      q: p.get("q") || undefined,
    }),
  );
}

export async function POST(req: Request) {
  const userId = await authenticate(req);
  if (!userId) return unauthorized();
  const parsed = parseTransaction(await req.json().catch(() => null));
  if (typeof parsed === "string") return error(parsed, 400);
  return NextResponse.json(insertTransaction(userId, parsed), { status: 201 });
}
