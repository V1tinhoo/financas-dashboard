import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";
import type { Transaction } from "../types";
import { CATEGORIES } from "./db";

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");

export async function signToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

/** Retorna o userId do token Bearer, ou null se inválido. */
export async function authenticate(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  try {
    const { payload } = await jwtVerify(header.slice(7), secret);
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export const error = (message: string, status: number) => NextResponse.json({ message }, { status });
export const unauthorized = () => error("Não autenticado", 401);

/** Valida o corpo de uma transação. Retorna a transação ou uma mensagem de erro. */
export function parseTransaction(body: unknown): Omit<Transaction, "id"> | string {
  if (!body || typeof body !== "object") return "Corpo inválido";
  const b = body as Record<string, unknown>;
  const description = typeof b.description === "string" ? b.description.trim() : "";
  const amount = Number(b.amount);
  const type = b.type;
  const category = typeof b.category === "string" ? b.category : "";
  const date = typeof b.date === "string" ? b.date : "";

  if (!description) return "Descrição é obrigatória";
  if (description.length > 120) return "Descrição muito longa";
  if (!Number.isFinite(amount) || amount <= 0) return "Valor deve ser maior que zero";
  if (type !== "income" && type !== "expense") return "Tipo inválido";
  if (!CATEGORIES[type].includes(category)) return "Categoria inválida";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return "Data inválida";

  return { description, amount: Math.round(amount * 100) / 100, type, category, date };
}
