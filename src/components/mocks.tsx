import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius } from '@/constants/theme';
import { Media, type PhotoKey } from '@/content/media';

export function Photo({ name, style }: { name: PhotoKey; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.photo, style]}>
      <Image source={Media[name]} style={StyleSheet.absoluteFill} contentFit="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { borderRadius: Radius.tile, overflow: 'hidden', backgroundColor: Colors.line },
});
