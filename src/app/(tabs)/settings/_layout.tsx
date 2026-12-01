import { Stack } from 'expo-router';

import { stackScreenOptions, tabRootOptions } from '@/components/stack-options';

export default function SettingsStack() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={tabRootOptions('Settings')} />
      <Stack.Screen name="faq" options={{ title: 'Questions' }} />
    </Stack>
  );
}
