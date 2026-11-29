// Import React
import React from 'react';

// Import safe area provider
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import app navigation
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {

  // Start app with navigation
  return (
      <SafeAreaProvider>
        <AppNavigator />
      </SafeAreaProvider>
  );

}