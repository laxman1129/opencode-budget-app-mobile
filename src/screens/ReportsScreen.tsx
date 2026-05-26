import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { useTheme } from '../hooks/useTheme';
import { formatCurrency, calculatePercentage } from '../utils/helpers';

const ReportsScreen = () => {
  const { envelopes, transactions, goals } = useEnvelopeStore();
  const { colors } = useTheme();

  // Calculate financial summaries
  const { totalIncome, totalExpenses, netSavings, totalSavedInGoals } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalSavedInGoals = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);

    return {
      totalIncome: income,
      totalExpenses: expenses,
      netSavings: income - expenses,
      totalSavedInGoals,
    };
  }, [transactions, goals]);

  // Calculate spending by envelope
  const spendingByEnvelope = useMemo(() => {
    if (envelopes.length === 0) return [];

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return envelopes
      .map(envelope => {
        const spent = transactions
          .filter(t => t.envelopeId === envelope.id && t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const percentage = totalExpenses > 0 ? calculatePercentage(spent, totalExpenses) : 0;

        return {
          ...envelope,
          spentAmount: spent,
          percentage,
        };
      })
      .filter(env => env.spentAmount > 0)
      .sort((a, b) => b.spentAmount - a.spentAmount);
  }, [envelopes, transactions]);

  // Group transactions by month
  const monthlyTransactions = useMemo(() => {
    const months = new Map<string, { income: number; expenses: number }>();

    transactions.forEach(transaction => {
      const monthKey = transaction.date.substring(0, 7); // "YYYY-MM"

      if (!months.has(monthKey)) {
        months.set(monthKey, { income: 0, expenses: 0 });
      }

      const monthData = months.get(monthKey)!;

      if (transaction.type === 'income') {
        monthData.income += transaction.amount;
      } else {
        monthData.expenses += transaction.amount;
      }
    });

    // Convert to array and sort descending by month
    const sortedMonths = Array.from(months.entries())
      .map(([month, data]) => ({
        month,
        ...data,
        net: data.income - data.expenses,
      }))
      .sort((a, b) => new Date(b.month).getTime() - new Date(a.month).getTime());

    return sortedMonths;
  }, [transactions]);

  const formatMonth = (monthStr: string) => {
    const date = new Date(monthStr + '-01');
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Financial Reports</Text>
      </View>

      <View style={styles.summaryCards}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Total Income</Text>
          <Text style={[styles.cardAmount, { color: '#10B981' }]}>
            {formatCurrency(totalIncome)}
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Total Expenses</Text>
          <Text style={[styles.cardAmount, { color: '#EF4444' }]}>
            {formatCurrency(totalExpenses)}
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Net Savings</Text>
          <Text style={[styles.cardAmount, { color: '#2196F3' }]}>
            {formatCurrency(netSavings)}
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Saved in Goals</Text>
          <Text style={[styles.cardAmount, { color: '#9C27B0' }]}>
            {formatCurrency(totalSavedInGoals)}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Spending by Envelope ({spendingByEnvelope.length})
        </Text>
        {spendingByEnvelope.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No envelopes yet
          </Text>
        ) : (
          spendingByEnvelope.map((envelope) => (
            <View key={envelope.id} style={styles.envelopeRow}>
              <View style={[styles.colorDot, { backgroundColor: envelope.color }]} />
              <Text style={[styles.envelopeName, { color: colors.text }]}>
                {envelope.name}
              </Text>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: `${envelope.percentage}%`,
                      backgroundColor: envelope.color,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.spentAmount, { color: colors.text }]}>
                {formatCurrency(envelope.spentAmount)}
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Goal Progress ({goals.length})
        </Text>
        {goals.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No goals yet
          </Text>
        ) : (
          goals.map((goal) => (
            <View key={goal.id} style={styles.goalRow}>
              <Text style={[styles.goalIcon, { color: colors.text }]}>
                {goal.icon}
              </Text>
              <View style={styles.goalInfo}>
                <Text style={[styles.goalName, { color: colors.text }]}>
                  {goal.name}
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${calculatePercentage(goal.currentAmount, goal.targetAmount)}%`,
                        backgroundColor: goal.color,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.goalAmount, { color: colors.text }]}>
                  {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)} (
                  {calculatePercentage(goal.currentAmount, goal.targetAmount)}%)
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Monthly Summary
        </Text>
        {monthlyTransactions.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No transactions yet
          </Text>
        ) : (
          monthlyTransactions.map((monthData) => (
            <View key={monthData.month} style={styles.monthRow}>
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {formatMonth(monthData.month)}
              </Text>
              <View style={styles.monthSummary}>
                <Text style={[styles.monthAmount, { color: '#10B981' }]}>
                  Income: {formatCurrency(monthData.income)}
                </Text>
                <Text style={[styles.monthAmount, { color: '#EF4444' }]}>
                  Expenses: {formatCurrency(monthData.expenses)}
                </Text>
                <Text style={[styles.monthAmount, { color: '#2196F3' }]}>
                  Net: {formatCurrency(monthData.net)}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 20,
  },
  card: {
    width: '48%',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 14,
    marginBottom: 4,
  },
  cardAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  envelopeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  envelopeName: {
    flex: 1,
    fontSize: 16,
  },
  barContainer: {
    flex: 1,
    height: 10,
    backgroundColor: '#E5E5E5',
    borderRadius: 5,
    overflow: 'hidden',
    marginHorizontal: 12,
  },
  bar: {
    height: '100%',
  },
  spentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 20,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  goalIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  goalInfo: {
    flex: 1,
  },
  goalName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  progressBar: {
    height: 10,
    backgroundColor: '#E5E5E5',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
  },
  goalAmount: {
    fontSize: 14,
  },
  monthRow: {
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  monthSummary: {
    marginLeft: 12,
  },
  monthAmount: {
    fontSize: 16,
    marginBottom: 4,
  },
});

export default ReportsScreen;