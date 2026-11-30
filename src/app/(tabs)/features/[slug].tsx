import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FeatureArt, Photo } from '@/components/mocks';
import { Card, Chevron, T, Tap } from '@/components/ui';
import { Colors, Fonts, Spacing, WebTabBarHeight } from '@/constants/theme';
import { allFeatures, featureGroups } from '@/content/site';

export default function FeatureScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const feature = allFeatures.find((f) => f.slug === slug);
  const group = featureGroups.find((g) => g.features.some((f) => f.slug === slug));

  if (!feature || !group) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Not found' }} />
        <T>This feature doesn’t exist.</T>
      </View>
    );
  }

  const related = group.features.filter((f) => f.slug !== feature.slug);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.content,
        Platform.OS !== 'ios' && { paddingBottom: insets.bottom + WebTabBarHeight + Spacing.lg },
      ]}>
      <Stack.Screen options={{ title: feature.title }} />

      <Card>
        <T variant="label" style={{ color: Colors.link }}>
          {group.title}
        </T>
        <T variant="h3" style={{ marginTop: 8 }}>
          {feature.title}
        </T>
        <T style={{ marginTop: Spacing.sm }}>{feature.body}</T>
        <FeatureArt feature={feature} large />
      </Card>

      <Card style={{ marginTop: Spacing.md }}>
        <T variant="label">What it does</T>
        {feature.points.map((p) => (
          <View key={p} style={styles.row}>
            <Text style={styles.check}>✓</Text>
            <T style={{ flex: 1, color: Colors.ink }}>{p}</T>
          </View>
        ))}
      </Card>

      <T variant="label" style={styles.relatedLabel}>
        More in this group
      </T>
      <Card style={{ padding: 0 }}>
        {related.map((f, i) => (
          <Tap
            key={f.slug}
            onPress={() => router.push({ pathname: '/features/[slug]', params: { slug: f.slug } })}
            style={[styles.relatedRow, i > 0 && styles.divider]}>
            <Photo name={f.photo} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <T variant="cardTitle" style={{ fontSize: 16 }}>
                {f.title}
              </T>
              <T variant="small" numberOfLines={1}>
                {f.body}
              </T>
            </View>
            <Chevron />
          </Tap>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.bg },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  check: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 22, color: Colors.blueDeep, width: 16 },
  relatedLabel: { marginTop: Spacing.lg, marginBottom: Spacing.sm, marginLeft: 4, color: Colors.ink45 },
  relatedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.line },
  thumb: { width: 48, height: 48, borderRadius: 10 },
});
