import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { useTheme } from '../hooks/useTheme';
import { useNavigation, useRoute } from '@react-navigation/native';
import { formatCurrency } from '../utils/helpers';

const AddGoalScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { addGoal, updateGoal, getGoalById } = useEnvelopeStore.getState();
  
  const isEditing = !!route.params?.goalId;
  const goalId = route.params?.goalId as string | undefined;

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💰');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedColor, setSelectedColor] = useState('#4CAF50');

  useEffect(() => {
    if (isEditing && goalId) {
      const goal = getGoalById(goalId);
      if (goal) {
        setName(goal.name);
        setIcon(goal.icon || '💰');
        setTargetAmount(goal.targetAmount.toString());
        setDeadline(goal.deadline || '');
        setSelectedColor(goal.color || '#4CAF50');
      }
    }
  }, [isEditing, goalId]);

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Goal name is required');
      return false;
    }
    
    const amount = parseFloat(targetAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Validation Error', 'Target amount must be greater than 0');
      return false;
    }
    
    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const amount = parseFloat(targetAmount);
    
    if (isEditing && goalId) {
      updateGoal(goalId, {
        name,
        targetAmount: amount,
        icon,
        deadline,
        color: selectedColor
      });
    } else {
      addGoal({
        name,
        targetAmount: amount,
        currentAmount: 0,
        icon,
        deadline,
        color: selectedColor
      });
    }

    Alert.alert('Success', 'Goal saved successfully', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  };

  const handleDelete = () => {
    if (!isEditing || !goalId) return;
    
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            useEnvelopeStore.getState().deleteGoal(goalId);
            navigation.goBack();
          }
        }
      ]
    );
  };

  const colorsArray = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4', '#FFC107', '#8BC34A', '#607D8B', '#F44336'];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerText, { color: colors.text }]}>
          {isEditing ? 'Edit Goal' : 'New Goal'}
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="e.g., Emergency Fund, Vacation"
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Icon (emoji)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="💰"
            value={icon}
            onChangeText={setIcon}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Target Amount</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={targetAmount}
            onChangeText={setTargetAmount}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Deadline (optional)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="YYYY-MM-DD"
            keyboardType="default"
            value={deadline}
            onChangeText={setDeadline}
          />
        </View>

        <View style={styles.colorPicker}>
          <Text style={[styles.label, { color: colors.text }]}>Color</Text>
          <View style={styles.colorsContainer}>
            {colorsArray.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorCircle,
                  {
                    backgroundColor: color,
                    borderWidth: selectedColor === color ? 3 : 0,
                    borderColor: colors.text
                  }
                ]}
                onPress={() => setSelectedColor(color)}
              />
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>Save Goal</Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={[styles.deleteButton, { backgroundColor: colors.surface }]}
            onPress={handleDelete}
          >
            <Text style={[styles.deleteButtonText, { color: colors.text }]}>Delete Goal</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    padding: 16,
    alignItems: 'center',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  colorPicker: {
    marginBottom: 24,
  },
  colorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  saveButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddGoalScreen;