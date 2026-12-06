export type TransactionType = "income" | "expense";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  /** Data no formato YYYY-MM-DD */
  date: string;
}

export type NewTransaction = Omit<Transaction, "id">;

export interface TransactionFilters {
  type?: TransactionType | "";
  category?: string;
  month?: string; // YYYY-MM
  q?: string;
}

export interface MonthlyPoint {
  month: string; // YYYY-MM
  income: number;
  expense: number;
  balance: number;
  cumulative: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
}

export interface Summary {
  balance: number;
  income: number;
  expense: number;
  savingsRate: number;
  monthly: MonthlyPoint[];
  expensesByCategory: CategoryTotal[];
  incomeByCategory: CategoryTotal[];
}

export interface Categories {
  income: string[];
  expense: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
