import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { FeatureArt } from '@/components/mocks';
import { Chevron, Screen, SectionHeading, T, Tap } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { featureGroups } from '@/content/site';

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.top}>
        <T variant="h2" center>
          Feature suite
        </T>
        <T center style={{ marginTop: Spacing.sm }}>
          Everything you need to create short-form video at scale.
        </T>
      </View>

      {featureGroups.map((group, gi) => (
        <View key={group.title}>
          {gi === 0 ? (
            <T variant="h3" center style={styles.groupTitle}>
              {group.title}
            </T>
          ) : (
            <SectionHeading title={group.title} />
          )}
          {group.features.map((f) => (
            <Tap
              key={f.slug}
              onPress={() => router.push({ pathname: '/feature/[slug]', params: { slug: f.slug } })}
              style={styles.card}
              accessibilityLabel={`${f.title}. ${f.body}`}>
              <View style={styles.cardHead}>
                <T variant="cardTitle" style={{ flex: 1 }}>
                  {f.title}
                </T>
                <Chevron />
              </View>
              <T style={{ marginTop: 6 }}>{f.body}</T>
              <FeatureArt feature={f} />
            </Tap>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { marginTop: Spacing.lg },
  groupTitle: { marginTop: Spacing.xl, marginBottom: Spacing.lg },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.lg - 4,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  cardHead: { flexDirection: 'row', alignItems: 'center' },
});
