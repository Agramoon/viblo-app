import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/components/stack-options';

export default function HomeStack() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: 'Home', headerShown: false }} />
    </Stack>
  );
}
