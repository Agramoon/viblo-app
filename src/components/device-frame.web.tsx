import { usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaFrameContext, SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { Device } from '@/constants/theme';

const BEZEL = 12;
const insets = { top: Device.insetTop, bottom: Device.insetBottom, left: 0, right: 0 };

/**
 * Web preview only. Renders the app at exactly iPhone 18 Pro size (402 × 874 pt) with its
 * safe areas, a status bar, the Dynamic Island and the home indicator, so screenshots match
 * the phone. On a narrow browser window it fills the window but keeps the same safe areas.
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const win = useWindowDimensions();
  const framed = win.width >= Device.width + 2 * BEZEL + 24;
  const width = framed ? Device.width : win.width;
  const height = framed ? Device.height : win.height;
  const scale = framed ? Math.min(1, (win.height - 24) / (Device.height + 2 * BEZEL)) : 1;

  const screen = (
    <View style={[styles.screen, { width, height }, framed && styles.screenRounded]}>
      <SafeAreaFrameContext.Provider value={{ x: 0, y: 0, width, height }}>
        <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>
      </SafeAreaFrameContext.Provider>
      <StatusBarOverlay />
      <HomeIndicator />
    </View>
  );

  if (!framed) return screen;

  return (
    <View style={styles.stage}>
      <View style={[styles.bezel, scale < 1 && { transform: [{ scale }] }]}>{screen}</View>
    </View>
  );
}

function HomeIndicator() {
  const light = usePathname().startsWith('/project/');
  return <View pointerEvents="none" style={[styles.homeIndicator, light && { backgroundColor: '#fff' }]} />;
}

function StatusBarOverlay() {
  // The editor is dark, so the status bar turns white there (StatusBar style="light" on a phone).
  const light = usePathname().startsWith('/project/');
  const ink = light ? '#fff' : '#000';
  return (
    <View pointerEvents="none" style={styles.statusBar}>
      <Text style={[styles.time, { color: ink }]}>9:41</Text>
      <View style={styles.island} />
      <View style={styles.indicators}>
        <View style={styles.signal}>
          {[5, 7, 9, 11].map((h) => (
            <View key={h} style={[styles.signalBar, { height: h, backgroundColor: ink }]} />
          ))}
        </View>
        <View style={[styles.battery, { borderColor: light ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }]}>
          <View style={[styles.batteryFill, { backgroundColor: ink }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#202127' },
  bezel: {
    padding: BEZEL,
    borderRadius: Device.cornerRadius + BEZEL,
    backgroundColor: '#0B0B0E',
    boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
  },
  // isolation forces Chrome to clip scrolled content to the rounded screen corners.
  screen: { overflow: 'hidden', backgroundColor: '#fff', isolation: 'isolate' },
  screenRounded: { borderRadius: Device.cornerRadius },
  statusBar: {
    zIndex: 1000,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 6,
  },
  time: { width: 70, fontSize: 17, fontWeight: '600', color: '#000', fontFamily: 'system-ui, -apple-system, sans-serif' },
  island: {
    position: 'absolute',
    top: Device.islandTop,
    left: (Device.width - Device.islandWidth) / 2,
    width: Device.islandWidth,
    height: Device.islandHeight,
    borderRadius: Device.islandHeight / 2,
    backgroundColor: '#000',
  },
  indicators: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6 },
  signal: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  signalBar: { width: 3, borderRadius: 1, backgroundColor: '#000' },
  battery: { width: 25, height: 12, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(0,0,0,0.4)', padding: 1.5 },
  batteryFill: { flex: 1, borderRadius: 2, backgroundColor: '#000' },
  homeIndicator: {
    zIndex: 1000,
    position: 'absolute',
    bottom: 8,
    left: (Device.width - 140) / 2,
    width: 140,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#000',
  },
});
