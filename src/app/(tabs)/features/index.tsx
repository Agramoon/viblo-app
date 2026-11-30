import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { FeatureArt } from '@/components/mocks';
import { Chevron, T, TabScreen, Tap } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { featureGroups } from '@/content/site';

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <TabScreen title="Features" subtitle="Everything you need to create short-form video at scale.">
      {featureGroups.map((group) => (
        <View key={group.title} style={styles.group}>
          <T variant="h3" center style={styles.groupTitle} accessibilityRole="header">
            {group.title}
          </T>
          {group.features.map((f) => (
            <Tap
              key={f.slug}
              onPress={() => router.push({ pathname: '/features/[slug]', params: { slug: f.slug } })}
              style={styles.card}
              accessibilityLabel={`${f.title}. ${f.body}`}>
              <View style={styles.cardHead}>
                <T variant="cardTitle" style={{ flex: 1 }}>
                  {f.title}
                </T>
                <Chevron />
              </View>
              <T style={{ marginTop: 4 }}>{f.body}</T>
              <FeatureArt feature={f} />
            </Tap>
          ))}
        </View>
      ))}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  group: { paddingHorizontal: Spacing.md },
  groupTitle: { marginTop: Spacing.xl, marginBottom: Spacing.md, paddingHorizontal: Spacing.md },
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: 18, marginBottom: 14, overflow: 'hidden' },
  cardHead: { flexDirection: 'row', alignItems: 'center' },
});
