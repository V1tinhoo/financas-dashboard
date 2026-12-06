import { cn } from "@/lib/cn";

const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Valor monetário com símbolo e centavos atenuados: "R$ 11.491,03". */
export function Money({ value, className, sign }: { value: number; className?: string; sign?: boolean }) {
  const parts = fmt.formatToParts(Math.abs(value));
  const symbol = parts.filter((p) => p.type === "currency").map((p) => p.value).join("");
  const int = parts.filter((p) => p.type === "integer" || p.type === "group").map((p) => p.value).join("");
  const frac = parts.find((p) => p.type === "fraction")?.value ?? "00";
  const prefix = value < 0 ? "−" : sign && value > 0 ? "+" : "";
  return (
    <span className={cn("num whitespace-nowrap", className)}>
      {prefix && <span className="mr-[0.15em]">{prefix}</span>}
      <span className="mr-[0.18em] text-[0.72em] font-medium opacity-60">{symbol}</span>
      {int}
      <span className="opacity-50">,{frac}</span>
    </span>
  );
}
