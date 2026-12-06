import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

/** Prévia estática do produto exibida no painel lateral. */
function ProductPreview() {
  const bars = [38, 52, 44, 61, 57, 72, 66, 84];
  const rows = [
    { d: "Salário", c: "Receita", v: "+ R$ 8.500,00", pos: true },
    { d: "Aluguel", c: "Moradia", v: "− R$ 2.400,00" },
    { d: "Supermercado", c: "Alimentação", v: "− R$ 396,99" },
  ];
  return (
    <div className="relative w-full max-w-md">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/40 backdrop-blur">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-zinc-400">Saldo do período</p>
            <p className="num mt-1 text-3xl font-semibold tracking-tight text-white">
              <span className="mr-1 text-base text-zinc-500">R$</span>11.491<span className="text-zinc-500">,03</span>
            </p>
          </div>
          <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-400">↑ 18,4%</span>
        </div>
        <div className="mt-6 flex h-20 items-end gap-2">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t-[4px] bg-gradient-to-t from-brand-600/60 to-brand-400" style={{ height: `${h}%`, opacity: 0.45 + i * 0.07 }} />
          ))}
        </div>
      </div>
      <div className="relative -mt-4 ml-10 mr-[-1.5rem] rounded-2xl border border-white/10 bg-zinc-900/90 p-4 shadow-2xl shadow-black/50 backdrop-blur">
        <p className="mb-2 text-xs font-medium text-zinc-400">Transações recentes</p>
        <ul className="divide-y divide-white/5">
          {rows.map((r) => (
            <li key={r.d} className="flex items-center justify-between py-2 text-[13px]">
              <span>
                <span className="block text-zinc-100">{r.d}</span>
                <span className="text-[11px] text-zinc-500">{r.c}</span>
              </span>
              <span className={`num font-medium ${r.pos ? "text-emerald-400" : "text-zinc-200"}`}>{r.v}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <main className="relative flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[360px] animate-rise">{children}</div>
        </div>
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">© {new Date().getFullYear()} Finanças · Projeto de portfólio</p>
      </main>

      <aside className="relative hidden overflow-hidden border-l border-zinc-800 bg-zinc-950 lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-40 right-0 h-[480px] w-[480px] rounded-full bg-brand-600/30 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[120px]" />

        <div className="relative max-w-md">
          <p className="eyebrow !text-brand-300">Painel financeiro pessoal</p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-white">
            Entenda para onde vai cada real.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
            Fluxo de caixa, despesas por categoria e evolução do saldo, tudo atualizado em tempo real a cada lançamento.
          </p>
        </div>

        <div className="relative flex justify-center py-10">
          <ProductPreview />
        </div>

        <div className="relative flex flex-wrap gap-2">
          {["Next.js 15", "TypeScript", "React Query", "Recharts", "Tailwind CSS"].map((t) => (
            <span key={t} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">{t}</span>
          ))}
        </div>
      </aside>
    </div>
  );
}
