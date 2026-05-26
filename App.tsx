import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { AddEnvelopeScreen } from './src/screens/AddEnvelopeScreen';
import { EnvelopeDetailScreen } from './src/screens/EnvelopeDetailScreen';
import { CreateTransactionScreen } from './src/screens/CreateTransactionScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SavingsScreen } from './src/screens/SavingsScreen';
import AddGoalScreen from './src/screens/AddGoalScreen';
import GoalDetailScreen from './src/screens/GoalDetailScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import { useTheme } from './src/hooks/useTheme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Custom Tab Bar Component
const CustomTabBar = ({ state, descriptors, navigation }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.tabBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || options.title || route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const getIcon = () => {
          switch (route.name) {
            case 'Dashboard': return isFocused ? '🏠' : '🏠';
            case 'Savings': return isFocused ? '💰' : '💰';
            case 'Reports': return isFocused ? '📊' : '📊';
            case 'Settings': return isFocused ? '⚙️' : '⚙️';
            default: return '';
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={[styles.tabItem, isFocused && { borderTopWidth: 3, borderTopColor: colors.primary }]}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <Text style={styles.tabIcon}>{getIcon()}</Text>
            <Text style={[styles.tabLabel, { color: isFocused ? colors.primary : colors.text }]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

function HomeNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DashboardMain" component={DashboardScreen} />
      <Stack.Screen 
        name="AddEnvelope" 
        component={AddEnvelopeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="EnvelopeDetail" 
        component={EnvelopeDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="CreateTransaction" 
        component={CreateTransactionScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

function SettingsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="SettingsMain" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

function SavingsGoalsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="SavingsMain" component={SavingsScreen} />
      <Stack.Screen name="AddGoal" component={AddGoalScreen} />
      <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
    </Stack.Navigator>
  );
}

function ReportsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ReportsMain" component={ReportsScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  const { colors } = useTheme();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
        }}
        tabBar={(props) => <CustomTabBar {...props} />}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={HomeNavigator}
          options={{ tabBarLabel: 'Home' }}
        />
        <Tab.Screen 
          name="Savings" 
          component={SavingsGoalsNavigator}
          options={{ tabBarLabel: 'Savings' }}
        />
        <Tab.Screen 
          name="Reports" 
          component={ReportsNavigator}
          options={{ tabBarLabel: 'Reports' }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsNavigator}
          options={{ tabBarLabel: 'Settings' }}
        />
      </Tab.Navigator>
      <StatusBar style={colors.text === '#FFFFFF' ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    height: 65,
    borderTopWidth: 1,
    paddingBottom: 10,
    paddingTop: 10,
    paddingHorizontal: 20,
    justifyContent: 'space-around',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 0,
    paddingBottom: 5,
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});
