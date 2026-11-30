import { Stack } from 'expo-router';

import { stackScreenOptions, tabRootOptions } from '@/components/stack-options';

export default function ReviewsStack() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={tabRootOptions('Reviews')} />
    </Stack>
  );
}
