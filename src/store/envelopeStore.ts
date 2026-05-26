import { create } from 'zustand';
import { Envelope, Transaction, Category, Goal, GoalContribution } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/categories';
import { storage } from '../utils/storage';

// Crypto-free ID generator (React Native has no global crypto)
const generateId = (): string =>
  Date.now().toString(36) + Math.random().toString(36).substring(2, 12);

interface EnvelopeState {
  envelopes: Envelope[];
  transactions: Transaction[];
  categories: Category[];
  goals: Goal[];
  goalContributions: GoalContribution[];
  loadState: () => Promise<void>;
  saveState: () => Promise<void>;
  resetAll: () => void;
  addEnvelope: (envelope: Omit<Envelope, 'id' | 'createdAt' | 'updatedAt' | 'spentAmount'>) => void;
  updateEnvelope: (id: string, updates: Partial<Omit<Envelope, 'id' | 'createdAt' | 'updatedAt'>>) => void;
  deleteEnvelope: (id: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  deleteTransaction: (id: string) => void;
  resetTransactions: (envelopeId: string) => void;
  getEnvelopeById: (id: string) => Envelope | undefined;
  getTransactionsByEnvelope: (envelopeId: string) => Transaction[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateGoal: (id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>>) => void;
  deleteGoal: (id: string) => void;
  contributeToGoal: (goalId: string, amount: number, note?: string) => void;
  deleteContribution: (id: string) => void;
  getGoalById: (id: string) => Goal | undefined;
  getContributionsByGoal: (goalId: string) => GoalContribution[];
}

const updateEnvelopeSpentAmounts = (
  envelopes: Envelope[],
  transactions: Transaction[],
): Envelope[] => {
  return envelopes.map((e) => {
    const envTransactions = transactions.filter((t) => t.envelopeId === e.id);
    const totalSpent = envTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const incomeTotal = envTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    return { ...e, spentAmount: totalSpent - incomeTotal, updatedAt: new Date().toISOString() };
  });
};

export const useEnvelopeStore = create<EnvelopeState>((set, get) => ({
  envelopes: [],
  transactions: [],
  categories: DEFAULT_CATEGORIES,
  goals: [],
  goalContributions: [],

  // ── Envelope methods ──────────────────────────────────────────

  addEnvelope: (data) => {
    const newEnvelope: Envelope = {
      ...data,
      id: generateId(),
      spentAmount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set({ envelopes: [...get().envelopes, newEnvelope] });
    get().saveState();
  },

  updateEnvelope: (id, updates) => {
    set({
      envelopes: get().envelopes.map((e) =>
        e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e,
      ),
    });
    get().saveState();
  },

  deleteEnvelope: (id) => {
    set({
      envelopes: get().envelopes.filter((e) => e.id !== id),
      transactions: get().transactions.filter((t) => t.envelopeId !== id),
    });
    get().saveState();
  },

  // ── Transaction methods ───────────────────────────────────────

  addTransaction: (data) => {
    const newTransaction: Transaction = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };

    const updatedTransactions = [...get().transactions, newTransaction];
    set({
      transactions: updatedTransactions,
      envelopes: updateEnvelopeSpentAmounts(get().envelopes, updatedTransactions),
    });
    get().saveState();
  },

  deleteTransaction: (id) => {
    const transaction = get().transactions.find((t) => t.id === id);
    if (!transaction) return;

    const updatedTransactions = get().transactions.filter((t) => t.id !== id);
    set({
      transactions: updatedTransactions,
      envelopes: updateEnvelopeSpentAmounts(get().envelopes, updatedTransactions),
    });
    get().saveState();
  },

  resetTransactions: (envelopeId) => {
    const updatedTransactions = get().transactions.filter((t) => t.envelopeId !== envelopeId);
    set({
      transactions: updatedTransactions,
      envelopes: get().envelopes.map((e) =>
        e.id === envelopeId ? { ...e, spentAmount: 0, updatedAt: new Date().toISOString() } : e,
      ),
    });
    get().saveState();
  },

  getEnvelopeById: (id) => get().envelopes.find((e) => e.id === id),
  getTransactionsByEnvelope: (envelopeId) =>
    get().transactions.filter((t) => t.envelopeId === envelopeId),

  // ── Goal methods ──────────────────────────────────────────────

  addGoal: (data) => {
    const newGoal: Goal = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set({ goals: [...get().goals, newGoal] });
    get().saveState();
  },

  updateGoal: (id, updates) => {
    set({
      goals: get().goals.map((g) =>
        g.id === id ? { ...g, ...updates, updatedAt: new Date().toISOString() } : g,
      ),
    });
    get().saveState();
  },

  deleteGoal: (id) => {
    set({
      goals: get().goals.filter((g) => g.id !== id),
      goalContributions: get().goalContributions.filter((c) => c.goalId !== id),
    });
    get().saveState();
  },

  contributeToGoal: (goalId, amount, note = '') => {
    const contribution: GoalContribution = {
      id: generateId(),
      goalId,
      amount,
      date: new Date().toISOString(),
      note,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      goalContributions: [...state.goalContributions, contribution],
      goals: state.goals.map((g) =>
        g.id === goalId
          ? { ...g, currentAmount: g.currentAmount + amount, updatedAt: new Date().toISOString() }
          : g,
      ),
    }));
    get().saveState();
  },

  deleteContribution: (id) => {
    const contribution = get().goalContributions.find((c) => c.id === id);
    if (!contribution) return;

    set({
      goalContributions: get().goalContributions.filter((c) => c.id !== id),
      goals: get().goals.map((g) =>
        g.id === contribution.goalId
          ? {
              ...g,
              currentAmount: Math.max(0, g.currentAmount - contribution.amount),
              updatedAt: new Date().toISOString(),
            }
          : g,
      ),
    });
    get().saveState();
  },

  getGoalById: (id) => get().goals.find((g) => g.id === id),
  getContributionsByGoal: (goalId) =>
    get().goalContributions.filter((c) => c.goalId === goalId),

  // ── Reset ─────────────────────────────────────────────────────

  resetAll: () => {
    set({
      envelopes: [],
      transactions: [],
      goals: [],
      goalContributions: [],
    });
    get().saveState();
  },

  // ── Persistence ───────────────────────────────────────────────

  saveState: async () => {
    try {
      const { envelopes, transactions, goals, goalContributions } = get();
      const data = JSON.stringify({ envelopes, transactions, goals, goalContributions });
      await storage.saveData(data);
    } catch (error) {
      console.error('Failed to save state:', error);
    }
  },

  loadState: async () => {
    try {
      const data = await storage.loadData();
      if (data) {
        const parsed = JSON.parse(data);
        set({
          envelopes: parsed.envelopes || [],
          transactions: parsed.transactions || [],
          goals: parsed.goals || [],
          goalContributions: parsed.goalContributions || [],
        });
      }
    } catch (error) {
      console.error('Failed to load state:', error);
    }
  },
}));

// Load persisted state on import
useEnvelopeStore.getState().loadState();
