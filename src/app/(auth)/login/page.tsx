"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/hooks/use-auth";

const DEMO = { email: "demo@financas.dev", password: "demo1234" };

function LoginForm() {
  const login = useLogin();
  const expired = useSearchParams().get("expired");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [demo, setDemo] = useState(false);

  const enterDemo = () => {
    setDemo(true);
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    login.mutate(DEMO);
  };

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Bem-vindo de volta</h1>
      <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">Entre para acessar seu painel financeiro.</p>

      <button
        type="button"
        onClick={enterDemo}
        disabled={login.isPending}
        className="group mt-8 flex w-full items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/60 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60 dark:border-brand-500/20 dark:bg-brand-500/[0.06] dark:hover:border-brand-500/40"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-600 text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{demo && login.isPending ? "Entrando…" : "Explorar com conta demo"}</span>
          <span className="block text-xs text-zinc-500 dark:text-zinc-400">Dados fictícios de 6 meses, sem cadastro</span>
        </span>
        <ArrowRight className="h-4 w-4 text-brand-600 transition group-hover:translate-x-0.5 dark:text-brand-400" />
      </button>

      <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" /> ou com e-mail <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setDemo(false);
          login.mutate({ email, password });
        }}
      >
        {expired && !login.error && <FormError message="Sua sessão expirou. Entre novamente." />}
        <FormError message={login.error?.message} />
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input id="email" type="email" className="input" placeholder="voce@exemplo.com" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Senha</label>
          <input id="password" type="password" className="input" placeholder="••••••••" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" className="h-10 w-full" loading={login.isPending && !demo}>Entrar</Button>
      </form>

      <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Ainda não tem conta?{" "}
        <Link href="/register" className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">Criar conta</Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
