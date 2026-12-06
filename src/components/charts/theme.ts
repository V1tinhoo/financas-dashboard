"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/**
 * Paleta categórica validada (ordem fixa; tons claros e escuros escolhidos para cada superfície).
 * A cor segue a entidade (categoria), nunca a posição no ranking.
 */
const SLOTS = {
  light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"],
  dark: ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#0ca30c", "#9085e9", "#e66767"],
};
const OTHER = { light: "#a1a1aa", dark: "#71717a" };

/** Slot fixo por categoria ("Outros" é sempre cinza). */
const CATEGORY_SLOT: Record<string, number> = {
  Moradia: 0,
  Alimentação: 1,
  Transporte: 2,
  Lazer: 3,
  Saúde: 4,
  Educação: 5,
  Assinaturas: 6,
  Salário: 0,
  Freelance: 6,
  Investimentos: 2,
};

export function categoryColor(category: string, dark: boolean) {
  const slot = CATEGORY_SLOT[category];
  const mode = dark ? "dark" : "light";
  return slot === undefined ? OTHER[mode] : SLOTS[mode][slot];
}

/** Receitas x despesas. Sempre acompanhadas de legenda, sinal (+/−) e posição fixa. */
export function seriesColors(dark: boolean) {
  return dark
    ? { income: "#199e70", expense: "#e66767", balance: "#818cf8" }
    : { income: "#1baf7a", expense: "#e34948", balance: "#4f46e5" };
}

/** Cores de eixos/grade dependentes do tema (Recharts não lê variáveis CSS em atributos SVG). */
export function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return {
    dark,
    series: seriesColors(dark),
    surface: dark ? "#141416" : "#ffffff",
    grid: dark ? "#27272a" : "#f0f0f1",
    axis: dark ? "#71717a" : "#a1a1aa",
    cursor: dark ? "rgba(255,255,255,0.04)" : "rgba(9,9,11,0.035)",
    category: (c: string) => categoryColor(c, dark),
  };
}
