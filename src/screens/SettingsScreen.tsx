import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEnvelopeStore } from '../store/envelopeStore';
import { useTheme } from '../hooks/useTheme';
import { useColorScheme } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors, isDark, toggleTheme } = useTheme();
  const systemColorScheme = useColorScheme();
  const { envelopes, transactions, resetAll, getEnvelopeById } = useEnvelopeStore();
  const [followSystem, setFollowSystem] = useState(true);

  const handleExportData = async () => {
    try {
      const data = {
        envelopes: envelopes.map((env) => ({
          ...env,
          transactions: transactions.filter((t) => t.envelopeId === env.id),
        })),
        transactions,
        exportedAt: new Date().toISOString(),
      };

      const jsonString = JSON.stringify(data, null, 2);
      const fileName = `budget_data_${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, jsonString);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
        Alert.alert('Success', 'Data exported successfully!');
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const handleExportCSV = async () => {
    try {
      // Create CSV header
      let csv = 'Date,Envelope,Category,Description,Type,Amount\n';

      // Add transactions
      transactions.forEach((t) => {
        const envelope = getEnvelopeById(t.envelopeId);
        const category = envelope?.categoryId || 'Unknown';
        
        csv += `${t.date}`;
        csv += `,${envelope?.name || 'Unknown'}`;
        csv += `,${category}`;
        csv += `,${t.description.replace(/,/g, ';')}`;
        csv += `,${t.type}`;
        csv += `,${t.amount}\n`;
      });

      const fileName = `budget_data_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, csv);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
        Alert.alert('Success', 'Data exported as CSV successfully!');
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Export CSV error:', error);
      Alert.alert('Error', 'Failed to export CSV');
    }
  };

  const handleResetAll = () => {
    Alert.alert(
      'Reset All Data',
      'This will delete all envelopes, goals, and transactions. This action cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAll();
            Alert.alert('Success', 'All data has been reset');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
      </View>

      {/* Theme Section */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        
        <View style={styles.settingRow}>
          <View style={styles.settingLabel}>
            <Text style={styles.settingText}>Dark Mode</Text>
            <Text style={[styles.settingSubtext, { color: colors.textSecondary }]}>
              {followSystem ? `Follow system (currently ${systemColorScheme})` : (isDark ? 'Dark' : 'Light')}
            </Text>
          </View>
          <Switch
            value={followSystem}
            onValueChange={setFollowSystem}
            trackColor={{ false: '#E5E5E5', true: colors.primary }}
            thumbColor={followSystem ? colors.primary : '#f4f3f4'}
          />
        </View>

        {!followSystem && (
          <TouchableOpacity
            style={[styles.themeToggle, { backgroundColor: colors.border }]}
            onPress={toggleTheme}
          >
            <Text style={[styles.themeToggleText, { color: colors.text }]}>
              {isDark ? 'Switch to Light Mode ☀️' : 'Switch to Dark Mode 🌙'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Data Section */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Data Management</Text>

        <TouchableOpacity
          style={styles.settingButton}
          onPress={handleExportData}
        >
          <View style={[styles.buttonIcon, { backgroundColor: colors.border }]}>
            <Text style={styles.buttonIconText}>📥</Text>
          </View>
          <View style={styles.buttonContent}>
            <Text style={[styles.buttonTitle, { color: colors.text }]}>Export as JSON</Text>
            <Text style={[styles.buttonSubtext, { color: colors.textSecondary }]}>
              Backup all your data
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingButton}
          onPress={handleExportCSV}
        >
          <View style={[styles.buttonIcon, { backgroundColor: colors.border }]}>
            <Text style={styles.buttonIconText}>📊</Text>
          </View>
          <View style={styles.buttonContent}>
            <Text style={[styles.buttonTitle, { color: colors.text }]}>Export as CSV</Text>
            <Text style={[styles.buttonSubtext, { color: colors.textSecondary }]}>
              For spreadsheet apps
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* About Section */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Budget Envelopes</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>v1.0.0</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Total Envelopes</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{envelopes.length}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Total Transactions</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{transactions.length}</Text>
        </View>
      </View>

      {/* Danger Zone */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: '#EF4444' }]}>Danger Zone</Text>

        <TouchableOpacity
          style={[styles.dangerButton, { backgroundColor: colors.surface, borderLeftColor: '#EF4444' }]}
          onPress={handleResetAll}
        >
          <Text style={styles.dangerText}>Reset All Data</Text>
          <Text style={[styles.dangerSubtext, { color: colors.textSecondary }]}>
            Delete all envelopes and transactions
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 100 }} />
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
  section: {
    margin: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  settingLabel: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  themeToggle: {
    marginTop: 12,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  themeToggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  buttonIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  buttonIconText: {
    fontSize: 20,
  },
  buttonContent: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  buttonSubtext: {
    fontSize: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  dangerButton: {
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  dangerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 4,
  },
  dangerSubtext: {
    fontSize: 12,
  },
});
