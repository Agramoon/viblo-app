import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';

/**
 * The system tab bar: UITabBar on iOS (Liquid Glass on iOS 26+), Material bottom navigation
 * on Android. Each tab holds its own Stack, so pushes and swipe-back stay inside the tab.
 */
export default function TabsLayout() {
  return (
    <NativeTabs tintColor={Colors.blueDeep} indicatorColor={Colors.pill}>
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="features">
        <NativeTabs.Trigger.Label>Features</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="sparkles" md="auto_awesome" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reviews">
        <NativeTabs.Trigger.Label>Reviews</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'star.bubble', selected: 'star.bubble.fill' }} md="reviews" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="help">
        <NativeTabs.Trigger.Label>Help</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'questionmark.circle', selected: 'questionmark.circle.fill' }} md="help" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
