// Budget period types
export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Envelope {
  id: string;
  name: string;
  color: string;
  budgetAmount: number;
  spentAmount: number;
  period: BudgetPeriod;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  envelopeId: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoalContribution {
  id: string;
  goalId: string;
  amount: number;
  date: string;
  note: string;
  createdAt: string;
}

export interface AppState {
  envelopes: Envelope[];
  transactions: Transaction[];
  categories: Category[];
  goals: Goal[];
  goalContributions: GoalContribution[];
}
