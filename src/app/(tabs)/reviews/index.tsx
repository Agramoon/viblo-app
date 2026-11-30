import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { Card, Stars, T, TabScreen } from '@/components/ui';
import { Colors, Fonts, Gradient, Radius, Spacing } from '@/constants/theme';
import { stats, testimonials } from '@/content/site';

const avatarTints = ['#DCE6F6', '#E7DEFA', '#D9F2E6', '#FBE6D4', '#F9DDE7'];

export default function ReviewsScreen() {
  return (
    <TabScreen title="Reviews" subtitle="Real creators. Real results — when creating feels easy again, results follow.">
      <View style={styles.list}>
        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.summary}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </LinearGradient>

        {testimonials.map((t, i) => (
          <Card key={t.name} style={styles.card}>
            <Stars />
            <T style={styles.quote}>{t.text}</T>
            <View style={styles.who}>
              {/* Initials, not portraits: no photo is presented as a real customer. */}
              <View style={[styles.avatar, { backgroundColor: avatarTints[i % avatarTints.length] }]}>
                <Text style={styles.initial}>{t.name[0]}</Text>
              </View>
              <T variant="cardTitle" style={{ fontSize: 16 }}>
                {t.name}
              </T>
            </View>
          </Card>
        ))}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  summary: { flexDirection: 'row', borderRadius: Radius.card, paddingVertical: 18, paddingHorizontal: 8, marginBottom: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: Fonts.bold, fontSize: 24, color: '#fff' },
  statLabel: { fontFamily: Fonts.regular, fontSize: 11, lineHeight: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginTop: 2 },
  card: { marginBottom: 14 },
  quote: { marginTop: 10, color: Colors.ink, fontSize: 16, lineHeight: 24 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: Spacing.md },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.ink },
});
