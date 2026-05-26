import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { useTheme } from '../hooks/useTheme';
import { formatCurrency, formatDate } from '../utils/helpers';

interface RouteParams {
  goalId?: string;
}

const GoalDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { goalId } = route.params as RouteParams;
  const { goals, goalContributions, getGoalById, getContributionsByGoal, contributeToGoal, deleteContribution, deleteGoal } = useEnvelopeStore();
  const { colors } = useTheme();
  
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  
  const goal = useMemo(() => {
    return getGoalById(goalId || '');
  }, [goalId, goals]);
  
  const contributions = useMemo(() => {
    return getContributionsByGoal(goalId || '');
  }, [goalId, goalContributions]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  if (!goal) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.text }]}>
          Goal not found
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.backButtonText, { color: colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleContribute = () => {
    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0');
      return;
    }
    
    contributeToGoal(goalId || '', amountValue, note);
    setAmount('');
    setNote('');
    Alert.alert('Success', 'Contribution added successfully');
  };

  const handleDeleteContribution = (id: string) => {
    Alert.alert(
      'Delete Contribution',
      'Are you sure you want to delete this contribution?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteContribution(id) },
      ]
    );
  };

  const handleDeleteGoal = () => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
            deleteGoal(goalId || '');
            navigation.goBack();
          }
        },
      ]
    );
  };

  const progressPercentage = goal.targetAmount > 0 
    ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
    : 0;

  const remainingAmount = goal.targetAmount - goal.currentAmount;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.backButtonText, { color: colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('AddGoal', { goalId: goalId || '' })}
        >
          <Text style={[styles.editButtonText, { color: colors.primary }]}>
            Edit
          </Text>
        </TouchableOpacity>
      </View>

      {/* Overview Card */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <View style={styles.goalHeader}>
          <View style={[styles.icon, { backgroundColor: goal.color }]}>
            <Text style={styles.iconText}>{goal.icon}</Text>
          </View>
          <Text style={[styles.goalName, { color: colors.text }]}>
            {goal.name}
          </Text>
        </View>
        
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                backgroundColor: colors.surface,
                height: 10,
                borderRadius: 5,
              },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: goal.color,
                  height: '100%',
                  width: `${progressPercentage}%`,
                  borderRadius: 5,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: goal.color }]}>
              {formatCurrency(goal.currentAmount)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.text }]}>
              Saved
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatCurrency(goal.targetAmount)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.text }]}>
              Target
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {formatCurrency(remainingAmount)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.text }]}>
              Remaining
            </Text>
          </View>
        </View>

        <Text style={[styles.percentageText, { color: colors.text }]}>
          {progressPercentage.toFixed(0)}% complete
        </Text>

        {goal.deadline && (
          <Text style={[styles.deadlineText, { color: colors.text }]}>
            Due: {formatDate(goal.deadline)}
          </Text>
        )}
      </View>

      {/* Quick Contribute */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Quick Contribute
        </Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.surface }]}
            placeholder="Amount"
            placeholderTextColor={colors.textSecondary}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.surface }]}
            placeholder="Note (optional)"
            placeholderTextColor={colors.textSecondary}
            value={note}
            onChangeText={setNote}
          />
        </View>
        <TouchableOpacity
          style={[styles.contributeButton, { backgroundColor: colors.success }]}
          onPress={handleContribute}
        >
          <Text style={[styles.contributeButtonText, { color: colors.surface }]}>
            Add Contribution
          </Text>
        </TouchableOpacity>
      </View>

      {/* Contributions */}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Contributions ({contributions.length})
        </Text>
        {contributions.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No contributions yet
          </Text>
        ) : (
          <View>
            {contributions.map((contribution) => (
              <View key={contribution.id} style={styles.contributionItem}>
                <View style={styles.contributionDetails}>
                  <Text style={[styles.contributionDate, { color: colors.text }]}>
                    {formatDate(contribution.date)}
                  </Text>
                  {contribution.note ? (
                    <Text style={[styles.contributionNote, { color: colors.text }]}>
                      {contribution.note}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.contributionAmountContainer}>
                  <Text style={[styles.contributionAmount, { color: colors.success }]}>
                    +{formatCurrency(contribution.amount)}
                  </Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteContribution(contribution.id)}
                  >
                    <Text style={[styles.deleteButtonText, { color: colors.danger }]}>
                      ×
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Delete Goal Button */}
      <TouchableOpacity
        style={styles.deleteGoalButton}
        onPress={handleDeleteGoal}
      >
        <Text style={[styles.deleteGoalButtonText, { color: colors.danger }]}>
          Delete Goal
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  goalName: {
    fontSize: 20,
    fontWeight: '600',
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '400',
  },
  percentageText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  deadlineText: {
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  inputContainer: {
    marginBottom: 12,
  },
  input: {
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  contributeButton: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contributeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  contributionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  contributionDetails: {
    flex: 1,
  },
  contributionDate: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  contributionNote: {
    fontSize: 14,
    color: '#666',
  },
  contributionAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contributionAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
  },
  deleteButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    paddingVertical: 24,
  },
  deleteGoalButton: {
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  deleteGoalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  notFoundText: {
    textAlign: 'center',
    fontSize: 18,
    marginTop: 60,
  },
});

export default GoalDetailScreen;