import { createHash, randomUUID } from "node:crypto";
import type { Categories, Summary, Transaction, TransactionFilters, User } from "../types";

/**
 * Armazenamento em memória da API embutida (modo demonstração).
 * Em produção, aponte NEXT_PUBLIC_API_URL para a API real.
 * Os dados vivem enquanto a instância do servidor estiver ativa.
 */

export const CATEGORIES: Categories = {
  income: ["Salário", "Freelance", "Investimentos", "Outros"],
  expense: ["Moradia", "Alimentação", "Transporte", "Lazer", "Saúde", "Educação", "Assinaturas", "Outros"],
};

interface StoredUser extends User {
  passwordHash: string;
}

interface Store {
  users: Map<string, StoredUser>; // por e-mail
  transactions: Map<string, Transaction[]>; // por userId
}

export const hashPassword = (password: string) => createHash("sha256").update(password).digest("hex");

const g = globalThis as unknown as { __financasStore?: Store };

function store(): Store {
  if (!g.__financasStore) {
    g.__financasStore = { users: new Map(), transactions: new Map() };
    const demo: StoredUser = {
      id: "demo-user",
      name: "Victor",
      email: "demo@financas.dev",
      passwordHash: hashPassword("demo1234"),
    };
    g.__financasStore.users.set(demo.email, demo);
    g.__financasStore.transactions.set(demo.id, seedTransactions(6));
  }
  return g.__financasStore;
}

/* ---------------------------- seed ---------------------------- */

function prng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

function seedTransactions(months: number): Transaction[] {
  const rand = prng(42);
  const now = new Date();
  const list: Transaction[] = [];
  const add = (description: string, amount: number, type: Transaction["type"], category: string, y: number, m: number, d: number) => {
    const date = new Date(y, m, d);
    if (date > now) return;
    list.push({
      id: randomUUID(),
      description,
      amount: Math.round(amount * 100) / 100,
      type,
      category,
      date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    });
  };
  const between = (min: number, max: number) => min + rand() * (max - min);

  for (let i = months - 1; i >= 0; i--) {
    const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = ref.getFullYear();
    const m = ref.getMonth();

    add("Salário", 7800, "income", "Salário", y, m, 5);
    if (rand() > 0.35) add("Projeto freelance", between(900, 3200), "income", "Freelance", y, m, Math.ceil(between(10, 25)));
    add("Rendimento CDB", between(80, 220), "income", "Investimentos", y, m, 28);

    add("Aluguel", 2200, "expense", "Moradia", y, m, 8);
    add("Condomínio", 480, "expense", "Moradia", y, m, 10);
    add("Energia elétrica", between(140, 260), "expense", "Moradia", y, m, 15);
    add("Internet", 119.9, "expense", "Assinaturas", y, m, 12);
    add("Streaming", 55.9, "expense", "Assinaturas", y, m, 18);
    add("Academia", 129.9, "expense", "Saúde", y, m, 6);
    add("Curso online", between(60, 300), "expense", "Educação", y, m, 20);

    for (let w = 0; w < 4; w++) {
      add("Supermercado", between(180, 420), "expense", "Alimentação", y, m, 3 + w * 7);
      add("Combustível", between(90, 220), "expense", "Transporte", y, m, 4 + w * 7);
      if (rand() > 0.4) add("Restaurante", between(60, 180), "expense", "Alimentação", y, m, 6 + w * 7);
      if (rand() > 0.6) add("Cinema e lazer", between(50, 250), "expense", "Lazer", y, m, 7 + w * 7);
    }
    if (rand() > 0.5) add("Farmácia", between(40, 180), "expense", "Saúde", y, m, Math.ceil(between(1, 27)));
    if (rand() > 0.6) add("Viagem de fim de semana", between(400, 1400), "expense", "Lazer", y, m, 22);
  }
  return list;
}

/* ---------------------------- users ---------------------------- */

export function findUserByEmail(email: string) {
  return store().users.get(email.toLowerCase().trim());
}

export function findUserById(id: string): User | undefined {
  for (const u of store().users.values()) if (u.id === id) return publicUser(u);
}

export function createUser(name: string, email: string, password: string): User {
  const user: StoredUser = {
    id: randomUUID(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: hashPassword(password),
  };
  store().users.set(user.email, user);
  store().transactions.set(user.id, seedTransactions(3));
  return publicUser(user);
}

export const publicUser = ({ id, name, email }: StoredUser | User): User => ({ id, name, email });

/* ------------------------- transactions ------------------------ */

function txList(userId: string) {
  const s = store();
  if (!s.transactions.has(userId)) s.transactions.set(userId, []);
  return s.transactions.get(userId)!;
}

export function listTransactions(userId: string, f: TransactionFilters = {}) {
  const q = f.q?.toLowerCase().trim();
  return txList(userId)
    .filter(
      (t) =>
        (!f.type || t.type === f.type) &&
        (!f.category || t.category === f.category) &&
        (!f.month || t.date.startsWith(f.month)) &&
        (!q || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function insertTransaction(userId: string, data: Omit<Transaction, "id">) {
  const tx = { ...data, id: randomUUID() };
  txList(userId).push(tx);
  return tx;
}

export function updateTransaction(userId: string, id: string, data: Omit<Transaction, "id">) {
  const list = txList(userId);
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  list[idx] = { ...data, id };
  return list[idx];
}

export function removeTransaction(userId: string, id: string) {
  const list = txList(userId);
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  return true;
}

/* ---------------------------- summary --------------------------- */

const round = (n: number) => Math.round(n * 100) / 100;

export function buildSummary(userId: string, months: number): Summary {
  const now = new Date();
  const keys: string[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  }
  const monthly = new Map(keys.map((k) => [k, { income: 0, expense: 0 }]));
  const expCat = new Map<string, number>();
  const incCat = new Map<string, number>();

  for (const t of txList(userId)) {
    const bucket = monthly.get(t.date.slice(0, 7));
    if (!bucket) continue;
    bucket[t.type] += t.amount;
    const map = t.type === "expense" ? expCat : incCat;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }

  let cumulative = 0;
  const series = keys.map((month) => {
    const { income, expense } = monthly.get(month)!;
    cumulative += income - expense;
    return {
      month,
      income: round(income),
      expense: round(expense),
      balance: round(income - expense),
      cumulative: round(cumulative),
    };
  });

  const income = series.reduce((s, m) => s + m.income, 0);
  const expense = series.reduce((s, m) => s + m.expense, 0);
  const toList = (m: Map<string, number>) =>
    [...m.entries()].map(([category, total]) => ({ category, total: round(total) })).sort((a, b) => b.total - a.total);

  return {
    income: round(income),
    expense: round(expense),
    balance: round(income - expense),
    savingsRate: income > 0 ? (income - expense) / income : 0,
    monthly: series,
    expensesByCategory: toList(expCat),
    incomeByCategory: toList(incCat),
  };
}
