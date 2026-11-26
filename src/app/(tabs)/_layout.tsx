import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';

/**
 * System tab bar: UITabBar on iOS, Material bottom navigation on Android.
 * Each platform gets its own icon set (SF Symbols / Material Symbols).
 */
export default function TabsLayout() {
  return (
    <NativeTabs tintColor={Colors.blueDeep} backgroundColor={Colors.card} indicatorColor={Colors.pill}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="features">
        <NativeTabs.Trigger.Label>Features</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="sparkles" md="auto_awesome" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reviews">
        <NativeTabs.Trigger.Label>Reviews</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'star', selected: 'star.fill' }} md="star" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pricing">
        <NativeTabs.Trigger.Label>Pricing</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'tag', selected: 'tag.fill' }} md="sell" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="help">
        <NativeTabs.Trigger.Label>Help</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'questionmark.circle', selected: 'questionmark.circle.fill' }} md="help" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
