"use client";

import Link from "next/link";
import { useState } from "react";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { useRegister } from "@/hooks/use-auth";

export default function RegisterPage() {
  const register = useRegister();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Crie sua conta</h1>
      <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">Comece a organizar suas finanças em menos de um minuto.</p>

      <form
        className="mt-8 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          register.mutate(form);
        }}
      >
        <FormError message={register.error?.message} />
        <div>
          <label className="label" htmlFor="name">Nome</label>
          <input id="name" className="input" placeholder="Seu nome" autoComplete="name" required minLength={2} value={form.name} onChange={set("name")} />
        </div>
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input id="email" type="email" className="input" placeholder="voce@exemplo.com" autoComplete="email" required value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label className="label" htmlFor="password">Senha</label>
          <input id="password" type="password" className="input" placeholder="Mínimo de 6 caracteres" autoComplete="new-password" required minLength={6} value={form.password} onChange={set("password")} />
        </div>
        <Button type="submit" className="h-10 w-full" loading={register.isPending}>Criar conta</Button>
      </form>

      <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">Entrar</Link>
      </p>
    </>
  );
}
