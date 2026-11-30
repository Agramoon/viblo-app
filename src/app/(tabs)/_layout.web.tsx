import { TabList, Tabs, TabSlot, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, WebTabBarHeight } from '@/constants/theme';

type Icon = ComponentProps<typeof SymbolView>['name'];

const tabs: { name: string; href: '/' | '/features' | '/reviews' | '/help'; label: string; icon: Icon }[] = [
  { name: '(home)', href: '/', label: 'Home', icon: { web: 'home' } },
  { name: 'features', href: '/features', label: 'Features', icon: { web: 'auto_awesome' } },
  { name: 'reviews', href: '/reviews', label: 'Reviews', icon: { web: 'reviews' } },
  { name: 'help', href: '/help', label: 'Help', icon: { web: 'help' } },
];

/**
 * Web preview only: stands in for the iOS 26 floating tab bar so the layout can be
 * checked in a browser. Native builds use the system tab bar from _layout.tsx.
 */
export default function TabsLayout() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <Bar>
          {tabs.map((t) => (
            <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
              <TabButton icon={t.icon}>{t.label}</TabButton>
            </TabTrigger>
          ))}
        </Bar>
      </TabList>
    </Tabs>
  );
}

/** Triggers must be direct children of the TabList child, so the glass pill lives in here. */
function Bar(props: TabListProps) {
  const insets = useSafeAreaInsets();
  return (
    <View {...props} style={[styles.wrap, { bottom: Math.max(insets.bottom - 6, 8) }]}>
      <View style={styles.bar}>{props.children}</View>
    </View>
  );
}

function TabButton({ children, isFocused, icon, ref: _ref, ...props }: TabTriggerSlotProps & { icon: Icon }) {
  const color = isFocused ? Colors.blueDeep : '#404040';
  return (
    <Pressable {...props} style={[styles.tab, isFocused && styles.tabFocused]}>
      <SymbolView name={icon} size={24} tintColor={color} />
      <Text style={[styles.label, { color }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 20, alignItems: 'center', zIndex: 100 },
  bar: {
    flexDirection: 'row',
    width: '100%',
    height: WebTabBarHeight,
    backgroundColor: 'rgba(250,250,252,0.82)',
    backdropFilter: 'blur(18px)',
    borderRadius: 40,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    boxShadow: '0 8px 30px rgba(15,15,17,0.16)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 36, gap: 1 },
  tabFocused: { backgroundColor: 'rgba(25,65,227,0.10)' },
  label: { fontSize: 10, fontWeight: '600', fontFamily: 'system-ui, -apple-system, sans-serif' },
});
