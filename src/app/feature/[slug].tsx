import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { FeatureArt } from '@/components/mocks';
import { Card, GradientButton, T } from '@/components/ui';
import { Colors, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { allFeatures } from '@/content/site';

export default function FeatureScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const feature = allFeatures.find((f) => f.slug === slug);

  if (!feature) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Not found' }} />
        <T>This feature doesn’t exist.</T>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: feature.title }} />
      <Card>
        <T variant="h3">{feature.title}</T>
        <T style={{ marginTop: Spacing.sm }}>{feature.body}</T>
        <FeatureArt feature={feature} large />
      </Card>

      <Card style={{ marginTop: Spacing.md }}>
        <T variant="label">What you get</T>
        {feature.points.map((p) => (
          <View key={p} style={styles.row}>
            <Text style={styles.check}>✓</Text>
            <T style={{ flex: 1, color: Colors.ink }}>{p}</T>
          </View>
        ))}
      </Card>

      <GradientButton label="Sign Up - It’s free" style={{ marginTop: Spacing.lg }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.md, paddingBottom: Spacing.xxl },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.bg },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  check: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 23, color: Colors.blueDeep, width: 16 },
});
