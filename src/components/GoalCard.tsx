import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface GoalCardProps {
  name: string;
  targetAmount: number;
  currentAmount: number;
  color: string;
  icon: string;
  deadline?: string;
}

export const GoalCard: React.FC<GoalCardProps> = ({
  name,
  targetAmount,
  currentAmount,
  color,
  icon,
  deadline,
}) => {
  const { colors } = useTheme();
  const percentage = targetAmount > 0 ? Math.min(Math.round((currentAmount / targetAmount) * 100), 100) : 0;
  const remaining = Math.max(targetAmount - currentAmount, 0);
  const isComplete = currentAmount >= targetAmount;

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <View style={[styles.container, { borderLeftColor: color, backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
        </View>
        {isComplete && <Text style={[styles.completeBadge, { backgroundColor: colors.border }]}>✓ Done</Text>}
      </View>

      <View style={[styles.progressContainer, { backgroundColor: colors.border }]}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(percentage, 100)}%`, backgroundColor: isComplete ? '#10B981' : color },
            ]}
          />
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Saved</Text>
          <Text style={[styles.statValue, { color }]}>${currentAmount.toFixed(2)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Target</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>${targetAmount.toFixed(2)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Left</Text>
          <Text style={[styles.statValue, isComplete ? { color: '#10B981' } : { color: colors.text }]}>
            ${remaining.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.percentageText, { color: colors.textSecondary }]}>{percentage}% complete</Text>
        {deadline && <Text style={[styles.deadline, { color: colors.textSecondary }]}>Due {formatDate(deadline)}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 22,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  completeBadge: {
    fontSize: 13,
    fontWeight: '700',
    color: '#10B981',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressContainer: {
    height: 10,
    backgroundColor: '#E5E5E5',
    borderRadius: 5,
    marginBottom: 14,
    overflow: 'hidden',
  },
  progressBar: {
    flex: 1,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  stats: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 12,
    color: '#666666',
  },
  deadline: {
    fontSize: 12,
    color: '#666666',
  },
});
