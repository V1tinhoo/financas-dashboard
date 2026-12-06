import { NextResponse } from "next/server";
import { authenticate, error, parseTransaction, unauthorized } from "@/lib/server/auth";
import { removeTransaction, updateTransaction } from "@/lib/server/db";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const userId = await authenticate(req);
  if (!userId) return unauthorized();
  const parsed = parseTransaction(await req.json().catch(() => null));
  if (typeof parsed === "string") return error(parsed, 400);
  const tx = updateTransaction(userId, (await params).id, parsed);
  return tx ? NextResponse.json(tx) : error("Transação não encontrada", 404);
}

export async function DELETE(req: Request, { params }: Ctx) {
  const userId = await authenticate(req);
  if (!userId) return unauthorized();
  return removeTransaction(userId, (await params).id)
    ? new NextResponse(null, { status: 204 })
    : error("Transação não encontrada", 404);
}
