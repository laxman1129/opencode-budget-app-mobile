import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { EnvelopeCard } from '../components/EnvelopeCard';
import { calculatePercentage, formatCurrency } from '../utils/helpers';
import { useTheme } from '../hooks/useTheme';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const { envelopes } = useEnvelopeStore();

  const totalBudget = useMemo(
    () => envelopes.reduce((sum, env) => sum + env.budgetAmount, 0),
    [envelopes],
  );
  const totalSpent = useMemo(
    () => envelopes.reduce((sum, env) => sum + env.spentAmount, 0),
    [envelopes],
  );

  const handleAddEnvelope = () => {
    navigation.navigate('AddEnvelope');
  };

  const handleEnvelopePress = (envelopeId: string) => {
    navigation.navigate('EnvelopeDetail', { envelopeId });
  };

  const handleCreateTransaction = () => {
    navigation.navigate('CreateTransaction');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Envelope Budgeting
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Text style={[styles.settingsButton, { color: colors.text }]}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
          Total Budget
        </Text>
        <Text style={[styles.summaryAmount, { color: colors.text }]}>
          {formatCurrency(totalBudget)}
        </Text>
        
        <View style={[styles.separator, { backgroundColor: colors.border }]} />
        
        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
          Total Spent
        </Text>
        <Text style={[styles.summaryAmount, { color: totalSpent > totalBudget ? '#EF4444' : colors.text }]}>
          {formatCurrency(totalSpent)}
        </Text>

        <View style={styles.separator} />

        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
          Remaining
        </Text>
        <Text style={[styles.summaryAmount, { color: colors.text }]}>
          {formatCurrency(totalBudget - totalSpent)}
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleAddEnvelope}
        >
          <Text style={styles.actionButtonText}>+ Add Envelope</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}
          onPress={handleCreateTransaction}
        >
          <Text style={[styles.actionButtonText, { color: colors.text }]}>+ Transaction</Text>
        </TouchableOpacity>
      </View>

      {/* Envelopes Section */}
      <View style={styles.envelopesSection}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Envelopes</Text>
          <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
            {envelopes.length} {envelopes.length === 1 ? 'envelope' : 'envelopes'}
          </Text>
        </View>

        {envelopes.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
            <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
              No envelopes yet. Create your first envelope to start budgeting!
            </Text>
            <TouchableOpacity
              style={[styles.emptyStateButton, { backgroundColor: colors.primary }]}
              onPress={handleAddEnvelope}
            >
              <Text style={styles.emptyStateButtonText}>Create Envelope</Text>
            </TouchableOpacity>
          </View>
        ) : (
          envelopes.map((envelope) => (
            <TouchableOpacity
              key={envelope.id}
              onPress={() => handleEnvelopePress(envelope.id)}
              activeOpacity={0.7}
            >
              <EnvelopeCard
                name={envelope.name}
                budgetAmount={envelope.budgetAmount}
                spentAmount={envelope.spentAmount}
                color={envelope.color}
                percentage={calculatePercentage(envelope.spentAmount, envelope.budgetAmount)}
              />
            </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  settingsButton: {
    fontSize: 24,
  },
  summaryCard: {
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
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 12,
  },
  summaryAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    padding: 16,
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
    fontSize: 16,
    fontWeight: '600',
  },
  envelopesSection: {
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  sectionCount: {
    fontSize: 14,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyStateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
