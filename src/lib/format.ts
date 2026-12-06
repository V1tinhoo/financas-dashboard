const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compact = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCurrency = (value: number) => currency.format(value);
export const formatCompact = (value: number) => compact.format(value);
export const formatPercent = (value: number) =>
  `${(value * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2026-11" -> "nov/26" */
export function formatMonth(month: string) {
  const [y, m] = month.split("-");
  return `${MONTHS[Number(m) - 1]}/${y.slice(2)}`;
}

/** "2026-11-05" -> "05/11/2026" (sem conversão de fuso) */
export function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

export function todayISO() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
