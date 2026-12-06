import { NextResponse } from "next/server";
import { error, signToken } from "@/lib/server/auth";
import { findUserByEmail, hashPassword, publicUser } from "@/lib/server/db";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  if (typeof email !== "string" || typeof password !== "string") return error("Informe e-mail e senha", 400);

  const user = findUserByEmail(email);
  if (!user || user.passwordHash !== hashPassword(password)) return error("E-mail ou senha incorretos", 401);

  return NextResponse.json({ token: await signToken(user.id), user: publicUser(user) });
}
