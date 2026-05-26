import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { TransactionItem } from '../components/TransactionItem';
import { useTheme } from '../hooks/useTheme';
import { calculatePercentage, formatCurrency, formatDate } from '../utils/helpers';

export const EnvelopeDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { colors } = useTheme();
  const { getEnvelopeById, getTransactionsByEnvelope, deleteTransaction, updateEnvelope, deleteEnvelope } = useEnvelopeStore();
  const [refreshing, setRefreshing] = useState(false);

  const envelopeId = route.params?.envelopeId;
  const envelope = getEnvelopeById(envelopeId);
  const transactions = useMemo(() => 
    getTransactionsByEnvelope(envelopeId).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ),
    [envelopeId, getTransactionsByEnvelope]
  );

  const onRefresh = () => {
    setRefreshing(true);
    // Trigger a refresh of data if needed
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleDeleteTransaction = (transactionId: string) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTransaction(transactionId);
            Alert.alert('Success', 'Transaction deleted');
          },
        },
      ]
    );
  };

  const handleCreateTransaction = () => {
    navigation.navigate('CreateTransaction', { envelopeId });
  };

  const handleEditEnvelope = () => {
    navigation.navigate('AddEnvelope', { envelopeId });
  };

  const handleDeleteEnvelope = () => {
    Alert.alert(
      'Delete Envelope',
      `Are you sure you want to delete "${envelope?.name}"? All its transactions will also be deleted. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (envelopeId) {
              deleteEnvelope(envelopeId);
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleAddMoney = () => {
    // Quick add money to envelope
    const amounts = [10, 25, 50, 100];
    Alert.alert(
      'Add Money to Envelope',
      'Select an amount to add:',
      [
        ...amounts.map((amt) => ({
          text: `$${amt}`,
          onPress: () => {
            updateEnvelope(envelopeId, {
              budgetAmount: envelope!.budgetAmount + amt,
            });
            Alert.alert('Success', `Added $${amt} to ${envelope!.name}`);
          },
        })),
        {
          text: 'Custom Amount',
          onPress: () => {
            Alert.prompt(
              'Enter Amount',
              'How much would you like to add?',
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                },
                {
                  text: 'Add',
                  onPress: (value) => {
                    const amount = parseFloat(value || '0');
                    if (!isNaN(amount) && amount > 0) {
                      updateEnvelope(envelopeId, {
                        budgetAmount: envelope!.budgetAmount + amount,
                      });
                      Alert.alert('Success', `Added ${formatCurrency(amount)} to ${envelope!.name}`);
                    }
                  },
                },
              ],
              'plain-text',
              '',
              'decimal-pad'
            );
          },
        },
      ]
    );
  };

  if (!envelope) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.text }]}>
          Envelope not found
        </Text>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const percentage = calculatePercentage(envelope.spentAmount, envelope.budgetAmount);
  const remaining = envelope.budgetAmount - envelope.spentAmount;
  const isOverBudget = envelope.spentAmount > envelope.budgetAmount;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: colors.text }]}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleEditEnvelope}>
          <Text style={[styles.editButton, { color: colors.text }]}>✏️ Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Envelope Overview Card */}
      <View style={[styles.overviewCard, { backgroundColor: colors.surface }]}>
        <View style={styles.overviewHeader}>
          <Text style={[styles.overviewName, { color: colors.text, fontSize: 22, fontWeight: 'bold' }]}>
            {envelope.name}
          </Text>
          <View style={[styles.periodBadge, { backgroundColor: envelope.color }]}>
            <Text style={styles.periodText}>{envelope.period}</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(percentage, 100)}%`,
                  backgroundColor: isOverBudget ? '#EF4444' : envelope.color,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Budget</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatCurrency(envelope.budgetAmount)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Spent</Text>
            <Text style={[styles.statValue, { color: isOverBudget ? '#EF4444' : colors.text }]}>
              {formatCurrency(envelope.spentAmount)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Remaining</Text>
            <Text style={[styles.statValue, { color: isOverBudget ? '#EF4444' : '#10B981' }]}>
              {formatCurrency(remaining)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Percent</Text>
            <Text style={[styles.statValue, { color: isOverBudget ? '#EF4444' : envelope.color }]}>
              {percentage}%
            </Text>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={handleCreateTransaction}
          >
            <Text style={styles.actionButtonText}>+ Add Transaction</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}
            onPress={handleAddMoney}
          >
            <Text style={[styles.actionButtonText, { color: colors.text }]}>+ Add Budget</Text>
          </TouchableOpacity>
        </View>

        {/* Delete Button */}
        <TouchableOpacity
          style={[styles.deleteButton, { borderLeftColor: '#EF4444' }]}
          onPress={handleDeleteEnvelope}
        >
          <View style={[styles.deleteIcon, { backgroundColor: '#FEF2F2' }]}>
            <Text style={styles.deleteIconText}>🗑️</Text>
          </View>
          <View style={styles.deleteContent}>
            <Text style={styles.deleteButtonText}>Delete Envelope</Text>
            <Text style={[styles.deleteButtonSubtext, { color: colors.textSecondary }]}>
              Permanently remove this envelope and all its transactions
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Transactions Section */}
      <View style={styles.transactionsSection}>
        <View style={styles.transactionsHeader}>
          <Text style={[styles.transactionsTitle, { color: colors.text }]}>
            Recent Transactions
          </Text>
          <Text style={[styles.transactionCount, { color: colors.textSecondary }]}>
            {transactions.length} {transactions.length === 1 ? 'transaction' : 'transactions'}
          </Text>
        </View>

        {transactions.length === 0 ? (
          <View style={[styles.emptyTransactions, { backgroundColor: colors.surface }]}>
            <Text style={[styles.emptyTransactionsText, { color: colors.textSecondary }]}>
              No transactions yet. Add your first transaction!
            </Text>
            <TouchableOpacity
              style={[styles.emptyTransactionsButton, { backgroundColor: colors.primary }]}
              onPress={handleCreateTransaction}
            >
              <Text style={styles.emptyTransactionsButtonText}>Add Transaction</Text>
            </TouchableOpacity>
          </View>
        ) : (
          transactions.map((transaction) => (
            <TransactionItem
              key={transaction.id}
              id={transaction.id}
              description={transaction.description}
              amount={transaction.amount}
              type={transaction.type}
              date={formatDate(transaction.date)}
              onDelete={handleDeleteTransaction}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  overviewName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  periodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  periodText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  progressContainer: {
    height: 10,
    backgroundColor: '#E5E5E5',
    borderRadius: 5,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressBar: {
    flex: 1,
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  statItem: {
    width: '33.33%',
    alignItems: 'center',
    marginBottom: 16,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  deleteIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deleteIconText: {
    fontSize: 20,
  },
  deleteContent: {
    flex: 1,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 2,
  },
  deleteButtonSubtext: {
    fontSize: 12,
  },
  transactionsSection: {
    paddingBottom: 100,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  transactionCount: {
    fontSize: 14,
  },
  emptyTransactions: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyTransactionsText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyTransactionsButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyTransactionsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
