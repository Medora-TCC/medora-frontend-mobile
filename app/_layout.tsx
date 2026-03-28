import { Stack } from 'expo-router';
import '../global.css';
import { I18nProvider } from './providers/I18nProvider';

export default function RootLayout() {
  return (
    <I18nProvider>
      <Stack />
    </I18nProvider>
  );
}