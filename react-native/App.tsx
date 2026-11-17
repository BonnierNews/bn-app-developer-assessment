import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NewsScreen } from './src/news/NewsScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <NewsScreen />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
