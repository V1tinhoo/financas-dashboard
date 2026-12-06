"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

const order = ["light", "dark", "system"] as const;
const labels = { light: "Tema claro", dark: "Tema escuro", system: "Tema do sistema" };

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const current = (mounted ? theme : "system") as (typeof order)[number];
  const next = order[(order.indexOf(current) + 1) % order.length];
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;

  return (
    <Button variant="ghost" size="icon" onClick={() => setTheme(next)} title={`${labels[current]} (clique para alternar)`} aria-label={labels[current]}>
      <Icon className="h-[18px] w-[18px]" />
    </Button>
  );
}
