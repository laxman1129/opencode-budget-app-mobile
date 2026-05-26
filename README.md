# Envelope Budget App

A mobile budgeting app for individuals using the envelope budgeting method, built with React Native and Expo.

## Features

### Core Features
- **Envelope Management**: Create and manage budget envelopes with names, budgets, colors, and categories
- **Transaction Tracking**: Add income and expense transactions to envelopes
- **Budget Periods**: Support for weekly, monthly, and yearly budget cycles
- **Visual Dashboard**: Progress bars, spending overview, and budget status
- **Data Persistence**: All data is automatically saved and persisted on the device

### Additional Features
- **Dark Mode**: Automatic system theme detection with manual toggle option
- **Transaction Categories**: Pre-defined categories with color-coded icons
- **Export Data**: Export your budget data as JSON or CSV files
- **Budget Alerts**: Visual indicators when you're over budget

## Quick Start Guide

### Prerequisites
Before you begin, ensure you have the following installed:

- **Node.js** (v22.12.0 or later) [Download from nodejs.org](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Expo Go app** (for testing on physical device)
  - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
  - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

### Step-by-Step Setup

#### 1. Install Dependencies
Open your terminal in the project folder and run:
```bash
npm install
```
This will install all required packages (React Native, Expo, Navigation, etc.).

#### 2. Start the Development Server
```bash
npm start
# or
npx expo start
```
This will:
- Start Metro bundler (React Native's packager)
- Open Expo DevTools in your browser
- Show QR codes and options to run the app

#### 3. Run on Your Device

**Option A: iOS Simulator (Mac only)**
```bash
npm run ios
# or
npx expo run:ios
```
Press `i` in the terminal to run on iOS simulator.

**Option B: Android Emulator**
First, start an Android emulator through Android Studio, then:
```bash
npm run android
# or
npx expo run:android
```
Press `a` in the terminal to run on Android emulator.

**Option C: Physical Device (Expo Go)**
1. Install Expo Go app on your phone
2. In the terminal output from `npm start`, you'll see:
   - **QR Code** for iOS/Android
   - **Scan QR Code** option for Android
   - OR use **tunnel** mode: `npx expo start --tunnel`
3. Scan the QR code with:
   - **iOS**: Camera app → tap notification
   - **Android**: Expo Go app → Scan

**Option D: Web Browser**
```bash
npm run web
# or
npx expo start --web
```
Press `w` in the terminal to open in your browser.

### Development Workflow

After starting with `npm start`:

1. **Press `i`** → Run on iOS simulator
2. **Press `a`** → Run on Android emulator  
3. **Press `w`** → Open in web browser
4. **Press `Shift + M`** → Open Expo menu in simulator/device
5. **Press `r`** → Reload the app (in simulator/device)
6. **Press `c`** → Open console (in terminal)

### Troubleshooting Startup Issues

**Issue: "Cannot find module" or dependencies missing**
```bash
rm -rf node_modules
npm install
```

**Issue: Metro bundler stuck or errors**
```bash
npm start -- --reset-cache
# or
npx expo start --clear
```

**Issue: Port already in use (8081)**
```bash
# Kill the process using port 8081
lsof -ti:8081 | xargs kill -9

# Then restart
npm start
```

**Issue: TypeScript errors**
```bash
npm start -- --reset-cache
# Check TypeScript errors
npx tsc --noEmit
```

**Issue: Simulator won't open**
- **iOS**: Install Xcode Command Line Tools: `xcode-select --install`
- **Android**: Install Android Studio and set up Android SDK

### Building for Production

**iOS App Store:**
```bash
npx eas build --platform ios
```

**Android Play Store:**
```bash
npx eas build --platform android
```

*(Note: Requires [EAS](https://expo.dev/eas) account setup)*

---

Now that everything is set up, simply run:
```bash
npm start
```

Press `i`, `a`, or `w` to launch the app on your preferred platform, or scan the QR code with Expo Go!

## Usage Guide

### Creating Your First Envelope

1. Open the app and tap "+ Add Envelope"
2. Enter an envelope name (e.g., "Groceries", "Entertainment")
3. Set your budget amount for the period
4. Choose a budget period (weekly, monthly, or yearly)
5. Select a category from the dropdown
6. Pick a color to visually identify the envelope
7. Tap "Save Envelope"

### Adding Transactions

1. From the Dashboard, tap "+ Transaction" or select an envelope and tap "+ Add Transaction"
2. Choose the transaction type (Income or Expense)
3. Select the envelope this transaction belongs to
4. Choose a category
5. Enter the amount
6. Add a description
7. Tap "Add Transaction"

### Managing Your Budget

- View all envelopes and their spending progress
- Tap on any envelope to see detailed transactions
- Add money to envelopes or adjust budgets
- Delete transactions as needed

### Exporting Data

1. Go to Settings
2. Choose "Export as JSON" for a complete backup
3. Choose "Export as CSV" for spreadsheet compatibility

### Using Dark Mode

- The app automatically follows your system theme
- To manually override, go to Settings and toggle "Dark Mode"
- Use the theme switcher to manually change between light and dark modes

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── EnvelopeCard.tsx
│   └── TransactionItem.tsx
├── constants/          # App-wide constants
│   └── categories.ts
├── hooks/             # Custom React hooks
│   └── useTheme.ts
├── screens/           # App screens
│   ├── DashboardScreen.tsx
│   ├── AddEnvelopeScreen.tsx
│   ├── EnvelopeDetailScreen.tsx
│   ├── CreateTransactionScreen.tsx
│   └── SettingsScreen.tsx
├── store/            # State management
│   └── envelopeStore.ts
├── types/            # TypeScript type definitions
│   └── index.ts
├── utils/            # Utility functions
│   ├── helpers.ts
│   └── storage.ts
└── index.ts          # Main exports
```

## Technology Stack

- **React Native**: Cross-platform mobile framework
- **Expo**: Development tools and native APIs
- **TypeScript**: Type-safe JavaScript
- **React Navigation**: Navigation library
- **React Native Picker**: Dropdown picker component
- **Expo SecureStore**: Secure data persistence
- **Expo FileSystem**: File system operations
- **Expo Sharing**: File sharing capabilities

## Development

### Building for Production

iOS:
```bash
eas build --platform ios
```

Android:
```bash
eas build --platform android
```

### Code Quality

This project uses TypeScript for type safety and follows React Native best practices.

## Troubleshooting

### Common Issues

1. **App won't start**: Make sure all dependencies are installed
   ```bash
   rm -rf node_modules
   npm install
   ```

2. **Metro bundler errors**: Clear the cache
   ```bash
   npx expo start --clear
   ```

3. **Data not persisting**: Check that SecureStore is properly initialized

## Future Enhancements

- [ ] Push notifications for budget alerts
- [ ] Multiple currency support
- [ ] Budget planning and forecasting
- [ ] Transaction categories customization
- [ ] Recurring transactions
- [ ] Budget reports and analytics charts
- [ ] Cloud sync backup
- [ ] Biometric authentication

## License

This project is open source and available under the MIT License.

## Support

For issues and feature requests, please create an issue in the repository.

---

Built with ❤️ using React Native and Expo
