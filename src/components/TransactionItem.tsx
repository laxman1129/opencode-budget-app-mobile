import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { calculatePercentage } from '../utils/helpers';

interface TransactionItemProps {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  onDelete: (id: string) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  description,
  amount,
  type,
  date,
  onDelete,
}) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={[styles.iconContainer, { backgroundColor: colors.border }]}>
        <Text style={[styles.icon, { color: colors.textSecondary }]}>{type === 'income' ? '+' : '-'}</Text>
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.description, { color: colors.text }]}>{description}</Text>
        <Text style={[styles.date, { color: colors.textSecondary }]}>{date}</Text>
      </View>

      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: type === 'income' ? '#10B981' : colors.text }]}>
          {type === 'income' ? '+' : '-'}${Math.abs(amount).toFixed(2)}
        </Text>
        <TouchableOpacity onPress={() => onDelete(id)}>
          <Text style={styles.deleteButton}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  content: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#6B7280',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  deleteButton: {
    fontSize: 14,
    color: '#EF4444',
  },
});
