import {
  Briefcase,
  Car,
  Circle,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Repeat,
  TrendingUp,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Moradia: Home,
  Alimentação: UtensilsCrossed,
  Transporte: Car,
  Lazer: Clapperboard,
  Saúde: HeartPulse,
  Educação: GraduationCap,
  Assinaturas: Repeat,
  Salário: Briefcase,
  Freelance: Laptop,
  Investimentos: TrendingUp,
};

export const categoryIcon = (category: string): LucideIcon => ICONS[category] ?? Circle;
