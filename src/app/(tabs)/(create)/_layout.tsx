import { Stack } from 'expo-router';

import { stackScreenOptions, tabRootOptions } from '@/components/stack-options';
import { Glow } from '@/constants/theme';

export default function CreateStack() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={tabRootOptions('Create', Glow[0])} />
    </Stack>
  );
}
