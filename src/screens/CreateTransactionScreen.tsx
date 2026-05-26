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
import { TransactionType } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/categories';
import { formatCurrency } from '../utils/helpers';

export const CreateTransactionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { colors } = useTheme();
  const { envelopes, addTransaction, getEnvelopeById } = useEnvelopeStore();

  const [selectedEnvelopeId, setSelectedEnvelopeId] = useState(
    route.params?.envelopeId || envelopes[0]?.id || ''
  );
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedType, setSelectedType] = useState<TransactionType>('expense');
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORIES[0].id);

  const selectedEnvelope = getEnvelopeById(selectedEnvelopeId);

  const handleSave = () => {
    if (!selectedEnvelopeId) {
      Alert.alert('Error', 'Please select an envelope');
      return;
    }

    const transactionAmount = parseFloat(amount);
    if (isNaN(transactionAmount) || transactionAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    addTransaction({
      envelopeId: selectedEnvelopeId,
      amount: selectedType === 'expense' ? transactionAmount : -transactionAmount,
      type: selectedType,
      categoryId: selectedCategory,
      description: description.trim(),
      date: new Date().toISOString(),
    });

    Alert.alert('Success', 'Transaction added successfully');
    navigation.goBack();
  };

  if (envelopes.length === 0 && !route.params?.envelopeId) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.text }]}>
          No envelopes available. Create an envelope first.
        </Text>
        <TouchableOpacity
          style={[styles.emptyButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddEnvelope')}
        >
          <Text style={styles.emptyButtonText}>Create Envelope</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.surface }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.backButtonText, { color: colors.text }]}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>New Transaction</Text>
      </View>

      <View style={styles.form}>
        {/* Transaction Type Toggle */}
        <View style={styles.typeToggle}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              {
                backgroundColor: selectedType === 'expense' ? '#EF4444' : colors.surface,
                flex: 1,
                paddingVertical: 12,
                borderRadius: 10,
                marginRight: 8,
              },
            ]}
            onPress={() => setSelectedType('expense')}
          >
            <Text style={[
              styles.typeButtonText,
              { color: selectedType === 'expense' ? '#FFFFFF' : colors.text }
            ]}>
              Expense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              {
                backgroundColor: selectedType === 'income' ? '#10B981' : colors.surface,
                flex: 1,
                paddingVertical: 12,
                borderRadius: 10,
                marginLeft: 8,
              },
            ]}
            onPress={() => setSelectedType('income')}
          >
            <Text style={[
              styles.typeButtonText,
              { color: selectedType === 'income' ? '#FFFFFF' : colors.text }
            ]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>

        {/* Envelope Selection */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Envelope</Text>
          <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
            <Picker
              selectedValue={selectedEnvelopeId}
              onValueChange={setSelectedEnvelopeId}
              style={{ color: colors.text }}
            >
              {envelopes.map((env) => (
                <Picker.Item key={env.id} label={env.name} value={env.id} />
              ))}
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

        {/* Amount Input */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Amount</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="0.00"
            placeholderTextColor={colors.textSecondary}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Description Input */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea, { backgroundColor: colors.surface, color: colors.text }]}
            placeholder="What was this for?"
            placeholderTextColor={colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Budget Warning */}
        {selectedEnvelope && (
          <View style={[styles.warningBox, { backgroundColor: colors.surface }]}>
            <View style={styles.warningHeader}>
              <Text style={[styles.warningTitle, { color: colors.text }]}>
                Envelope: {selectedEnvelope.name}
              </Text>
              <Text style={[styles.warningBudget, { color: colors.textSecondary }]}>
                {formatCurrency(selectedEnvelope.budgetAmount)}
              </Text>
            </View>
            <View style={styles.warningStats}>
              <Text style={[styles.warningText, { color: colors.textSecondary }]}>
                Spent: {formatCurrency(selectedEnvelope.spentAmount)}
              </Text>
              <Text style={[styles.warningText, { color: selectedEnvelope.spentAmount > selectedEnvelope.budgetAmount ? '#EF4444' : colors.text }]}>
                Remaining: {formatCurrency(selectedEnvelope.budgetAmount - selectedEnvelope.spentAmount)}
              </Text>
            </View>
          </View>
        )}

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>Add Transaction</Text>
        </TouchableOpacity>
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
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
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
  typeToggle: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  typeButton: {
    paddingVertical: 12,
    borderRadius: 10,
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  warningBox: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 24,
  },
  warningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  warningBudget: {
    fontSize: 14,
  },
  warningStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  warningText: {
    fontSize: 14,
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
});
