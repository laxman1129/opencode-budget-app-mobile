// Default categories for envelope budgeting
import { Category } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Groceries', color: '#4CAF50', icon: '🛒' },
  { id: '2', name: 'Dining Out', color: '#FF9800', icon: '🍽️' },
  { id: '3', name: 'Transportation', color: '#2196F3', icon: '🚗' },
  { id: '4', name: 'Entertainment', color: '#9C27B0', icon: '🎬' },
  { id: '5', name: 'Shopping', color: '#E91E63', icon: '🛍️' },
  { id: '6', name: 'Bills & Utilities', color: '#F44336', icon: '💡' },
  { id: '7', name: 'Healthcare', color: '#00BCD4', icon: '🏥' },
  { id: '8', name: 'Savings', color: '#8BC34A', icon: '💰' },
  { id: '9', name: 'Education', color: '#3F51B5', icon: '📚' },
  { id: '10', name: 'Personal Care', color: '#FFC107', icon: '💇' },
  { id: '11', name: 'Income', color: '#00E676', icon: '💵' },
  { id: '12', name: 'Other', color: '#9E9E9E', icon: '📦' },
];

export const CATEGORY_COLORS = [
  '#4CAF50', '#FF9800', '#2196F3', '#9C27B0', '#E91E63',
  '#F44336', '#00BCD4', '#8BC34A', '#3F51B5', '#FFC107',
  '#00E676', '#9E9E9E', '#607D8B', '#795548', '#673AB7'
];
