import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';

/**
 * iPhone: the system tab bar (Liquid Glass on iOS 26+). Each tab holds its own Stack, so pushes
 * and swipe-back stay inside the tab. Android and web use the custom bar in _layout.tsx.
 */
export default function TabsLayout() {
  return (
    <NativeTabs tintColor={Colors.blueDeep} indicatorColor={Colors.pill}>
      <NativeTabs.Trigger name="(create)">
        <NativeTabs.Trigger.Label>Create</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'plus.circle', selected: 'plus.circle.fill' }} md="add_circle" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="projects">
        <NativeTabs.Trigger.Label>Projects</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'film.stack', selected: 'film.stack.fill' }} md="video_library" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
