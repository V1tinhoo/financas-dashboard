import { NextResponse } from "next/server";
import { error, signToken } from "@/lib/server/auth";
import { createUser, findUserByEmail } from "@/lib/server/db";

export async function POST(req: Request) {
  const { name, email, password } = await req.json().catch(() => ({}));
  if (typeof name !== "string" || name.trim().length < 2) return error("Nome deve ter ao menos 2 caracteres", 400);
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error("E-mail inválido", 400);
  if (typeof password !== "string" || password.length < 6) return error("Senha deve ter ao menos 6 caracteres", 400);
  if (findUserByEmail(email)) return error("E-mail já cadastrado", 409);

  const user = createUser(name, email, password);
  return NextResponse.json({ token: await signToken(user.id), user }, { status: 201 });
}
