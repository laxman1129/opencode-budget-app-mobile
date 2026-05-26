import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { useTheme } from '../hooks/useTheme';
import { BudgetPeriod } from '../types';
import { CATEGORY_COLORS, DEFAULT_CATEGORIES } from '../constants/categories';

export const AddEnvelopeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { colors } = useTheme();
  const { addEnvelope, updateEnvelope, getEnvelopeById } = useEnvelopeStore();
  
  const isEditing = route.params?.envelopeId !== undefined;
  const existingEnvelope = isEditing ? getEnvelopeById(route.params.envelopeId) : null;

  const [name, setName] = useState(existingEnvelope?.name || '');
  const [budgetAmount, setBudgetAmount] = useState(existingEnvelope?.budgetAmount.toString() || '');
  const [selectedPeriod, setSelectedPeriod] = useState<BudgetPeriod>(
    existingEnvelope?.period || 'monthly'
  );
  const [selectedColor, setSelectedColor] = useState(
    existingEnvelope?.color || CATEGORY_COLORS[0]
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    existingEnvelope?.categoryId || DEFAULT_CATEGORIES[0].id
  );

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an envelope name');
      return;
    }

    const amount = parseFloat(budgetAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }

    if (isEditing && existingEnvelope) {
      updateEnvelope(existingEnvelope.id, {
        name: name.trim(),
        budgetAmount: amount,
        period: selectedPeriod,
        color: selectedColor,
        categoryId: selectedCategory,
      });
      Alert.alert('Success', 'Envelope updated successfully');
    } else {
      addEnvelope({
        name: name.trim(),
        budgetAmount: amount,
        period: selectedPeriod,
        color: selectedColor,
        categoryId: selectedCategory,
      });
      Alert.alert('Success', 'Envelope created successfully');
    }

    navigation.goBack();
  };

  const handleDelete = () => {
    if (isEditing && existingEnvelope) {
      Alert.alert(
        'Delete Envelope',
        'Are you sure you want to delete this envelope? All transactions will also be deleted.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              useEnvelopeStore.getState().deleteEnvelope(existingEnvelope.id);
              navigation.goBack();
            },
          },
        ]
      );
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isEditing ? 'Edit Envelope' : 'New Envelope'}
        </Text>
      </View>

      <View style={styles.form}>
        {/* Name Input */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Envelope Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="e.g., Groceries, Entertainment"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
          />
        </View>

        {/* Budget Amount Input */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Monthly Budget</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="0.00"
            placeholderTextColor={colors.textSecondary}
            value={budgetAmount}
            onChangeText={setBudgetAmount}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Budget Period */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Budget Period</Text>
          <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
            <Picker
              selectedValue={selectedPeriod}
              onValueChange={(value: BudgetPeriod) => setSelectedPeriod(value)}
              style={{ color: colors.text }}
            >
              <Picker.Item label="Weekly" value="weekly" />
              <Picker.Item label="Monthly" value="monthly" />
              <Picker.Item label="Yearly" value="yearly" />
            </Picker>
          </View>
        </View>

        {/* Category Selection */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Category</Text>
          <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
            <Picker
              selectedValue={selectedCategory}
              onValueChange={setSelectedCategory}
              style={{ color: colors.text }}
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Color Selection */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Color</Text>
          <View style={styles.colorGrid}>
            {CATEGORY_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  {
                    backgroundColor: color,
                    borderColor: selectedColor === color ? colors.text : 'transparent',
                    borderWidth: 3,
                  },
                ]}
                onPress={() => setSelectedColor(color)}
              />
            ))}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>Save Envelope</Text>
        </TouchableOpacity>

        {/* Delete Button (only for editing) */}
        {isEditing && (
          <TouchableOpacity
            style={[styles.deleteButton, { backgroundColor: '#EF4444' }]}
            onPress={handleDelete}
          >
            <Text style={styles.saveButtonText}>Delete Envelope</Text>
          </TouchableOpacity>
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
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
  },
  pickerContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
});
