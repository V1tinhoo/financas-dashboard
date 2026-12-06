"use client";

import { ArrowLeftRight, BarChart3, Info, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLogout, useUser } from "@/hooks/use-auth";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";

const NAV = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { href: "/transacoes", label: "Transações", icon: ArrowLeftRight },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

function initials(name?: string) {
  return name?.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function Avatar({ name, className }: { name?: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-[11px] font-semibold text-white ring-2 ring-white dark:ring-zinc-900",
        className,
      )}
    >
      {initials(name) ?? ""}
    </span>
  );
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-0.5">
      <p className="eyebrow mb-2 px-3 !text-[10px]">Menu</p>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              active
                ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800/70 dark:text-white"
                : "text-zinc-500 hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/40 dark:hover:text-zinc-100",
            )}
          >
            {active && <span className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-500" />}
            <Icon className={cn("h-4 w-4", active ? "text-brand-600 dark:text-brand-400" : "text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function DemoNotice() {
  const { data: user } = useUser();
  if (user?.email !== "demo@financas.dev") return null;
  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
      <p className="mb-1 flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
        <Info className="h-3.5 w-3.5" /> Modo demonstração
      </p>
      Dados fictícios. Fique à vontade para criar, editar e excluir transações.
    </div>
  );
}

function UserBox() {
  const { data: user } = useUser();
  const logout = useLogout();
  return (
    <div className="flex items-center gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
      <Avatar name={user?.name} className="h-9 w-9" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user?.name ?? <span className="skeleton inline-block h-3.5 w-20" />}</p>
        <p className="truncate text-xs text-zinc-500">{user?.email}</p>
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={logout} title="Sair" aria-label="Sair">
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}

function SidebarContent({ onNavigate, top }: { onNavigate?: () => void; top: React.ReactNode }) {
  return (
    <>
      {top}
      <Nav onNavigate={onNavigate} />
      <div className="mt-auto space-y-4">
        <DemoNotice />
        <UserBox />
      </div>
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data: user } = useUser();
  useEffect(() => setOpen(false), [pathname]);

  const title = NAV.find((n) => pathname.startsWith(n.href))?.label ?? "";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 border-r border-zinc-200 bg-white px-4 py-5 dark:border-zinc-800/80 dark:bg-zinc-950 lg:flex">
        <SidebarContent top={<Link href="/dashboard" className="px-2"><Logo /></Link>} />
      </aside>

      {/* Drawer mobile */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <div className={cn("absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px] transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-8 bg-white px-4 py-5 shadow-pop transition-transform duration-300 dark:bg-zinc-950",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SidebarContent
            onNavigate={() => setOpen(false)}
            top={
              <div className="flex items-center justify-between px-2">
                <Logo />
                <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Fechar menu"><X className="h-5 w-5" /></Button>
              </div>
            }
          />
        </aside>
      </div>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-zinc-200 bg-zinc-50/80 px-4 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80 sm:px-6 lg:px-10">
          <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-zinc-400 sm:inline">Finanças</span>
            <span className="hidden text-zinc-300 dark:text-zinc-700 sm:inline">/</span>
            <span className="font-medium">{title}</span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <span className="mx-2 h-5 w-px bg-zinc-200 dark:bg-zinc-800" />
            <Avatar name={user?.name} />
          </div>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
