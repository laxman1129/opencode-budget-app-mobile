import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface EnvelopeCardProps {
  name: string;
  budgetAmount: number;
  spentAmount: number;
  color: string;
  percentage: number;
}

export const EnvelopeCard: React.FC<EnvelopeCardProps> = ({
  name,
  budgetAmount,
  spentAmount,
  color,
  percentage,
}) => {
  const remaining = budgetAmount - spentAmount;
  const isOverBudget = spentAmount > budgetAmount;
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { borderLeftColor: color, backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
        <Text style={[styles.percentage, { color: isOverBudget ? '#EF4444' : color }]}>
          {percentage}%
        </Text>
      </View>

      <View style={[styles.progressContainer, { backgroundColor: colors.border }]}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: isOverBudget ? '#EF4444' : color,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Budget</Text>
          <Text style={[styles.detailValue, { color: colors.text }]}>
            ${budgetAmount.toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Spent</Text>
          <Text style={[styles.detailValue, { color: isOverBudget ? '#EF4444' : colors.text }]}>
            ${spentAmount.toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Remaining</Text>
          <Text style={[styles.detailValue, { color: isOverBudget ? '#EF4444' : '#10B981' }]}>
            ${remaining.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  percentage: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressContainer: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    flex: 1,
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});
