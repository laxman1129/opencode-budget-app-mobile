import * as SecureStore from 'expo-secure-store';

// Key must only contain alphanumeric characters, ".", "-", and "_"
const STORAGE_KEY = 'budget_app_data';

export const storage = {
  async saveData(data: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEY, data);
    } catch (error) {
      console.error('Error saving data:', error);
      // Fail silently - data will start fresh
    }
  },

  async loadData(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEY);
    } catch (error) {
      console.error('Error loading data:', error);
      return null;
    }
  },

  async clearData(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  },
};
