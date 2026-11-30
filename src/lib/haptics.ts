import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Haptics on phones only: the web fallback (Vibration API) is unreliable and can prompt. */
const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptic = {
  light: () => enabled && void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  select: () => enabled && void Haptics.selectionAsync(),
  success: () => enabled && void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
};

export type HapticKind = keyof typeof haptic;
