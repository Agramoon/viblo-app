import { TabList, Tabs, TabSlot, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, MaxContentWidth } from '@/constants/theme';

/** Web preview only: a floating pill bar standing in for the system tab bar. */
export default function TabsLayout() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <Bar>
            <TabTrigger name="index" href="/" asChild>
              <TabButton>Home</TabButton>
            </TabTrigger>
            <TabTrigger name="features" href="/features" asChild>
              <TabButton>Features</TabButton>
            </TabTrigger>
            <TabTrigger name="reviews" href="/reviews" asChild>
              <TabButton>Reviews</TabButton>
            </TabTrigger>
            <TabTrigger name="pricing" href="/pricing" asChild>
              <TabButton>Pricing</TabButton>
            </TabTrigger>
            <TabTrigger name="help" href="/help" asChild>
              <TabButton>Help</TabButton>
            </TabTrigger>
          </Bar>
      </TabList>
    </Tabs>
  );
}

/** Triggers must be direct children of the TabList child, so the pill wrapper lives in here. */
function Bar(props: TabListProps) {
  return (
    <View {...props} style={styles.wrap}>
      <View style={styles.bar}>{props.children}</View>
    </View>
  );
}

function TabButton({ children, isFocused, ref: _ref, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={[styles.tab, isFocused && styles.tabFocused]}>
      <Text style={[styles.label, isFocused && styles.labelFocused]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', bottom: 0, width: '100%', padding: 14, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: MaxContentWidth,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 50,
    padding: 6,
    boxShadow: '0 8px 28px rgba(15,15,17,0.14)',
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 50 },
  tabFocused: { backgroundColor: Colors.pill },
  label: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink70 },
  labelFocused: { color: Colors.blueDeep },
});
