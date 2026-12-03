import { TabList, Tabs, TabSlot, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Image, type ImageSource } from 'expo-image';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, WebTabBarHeight } from '@/constants/theme';

const tabs: { name: string; href: '/' | '/projects' | '/settings'; label: string; icon: ImageSource }[] = [
  { name: '(create)', href: '/', label: 'Create', icon: require('@/assets/images/tab-create.png') },
  { name: 'projects', href: '/projects', label: 'Projects', icon: require('@/assets/images/tab-projects.png') },
  { name: 'settings', href: '/settings', label: 'Settings', icon: require('@/assets/images/tab-settings.png') },
];

/*
 * The icons are small images that ship with the app (made by scripts/make-icons.py), not an icon
 * font: the font is about 1 MB, so on a slow link or after a reload the tabs could stay blank.
 */

/**
 * Android and the web preview: a light floating bar in the iOS 26 style, with brand-blue icons,
 * so every phone gets the same look. iPhone uses the system tab bar from _layout.ios.tsx.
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

function TabButton({ children, isFocused, icon, ref: _ref, ...props }: TabTriggerSlotProps & { icon: ImageSource }) {
  const color = isFocused ? Colors.blueDeep : '#404040';
  return (
    <Pressable {...props} style={({ pressed }) => [styles.tab, isFocused && styles.tabFocused, pressed && styles.tabPressed]}>
      <Image source={icon} style={styles.icon} tintColor={color} contentFit="contain" />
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
    // Android has no background blur, so the bar is nearly solid there.
    backgroundColor: Platform.OS === 'web' ? 'rgba(250,250,252,0.82)' : 'rgba(250,250,252,0.97)',
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(18px)' } : null),
    borderRadius: 40,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    boxShadow: '0 8px 30px rgba(15,15,17,0.16)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 36, gap: 1 },
  tabFocused: { backgroundColor: 'rgba(25,65,227,0.10)' },
  tabPressed: { opacity: 0.88, transform: [{ scale: 0.96 }] },
  icon: { width: 24, height: 24 },
  label: { fontSize: 10.5, fontFamily: Fonts.semibold },
});
