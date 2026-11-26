import { StyleSheet, Text, View } from 'react-native';

import { Card, GradientButton, Screen, Stars, T } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { testimonials } from '@/content/site';

const avatarTints = ['#DCE6F6', '#E7DEFA', '#D9F2E6', '#FBE6D4', '#F9DDE7'];

export default function ReviewsScreen() {
  return (
    <Screen>
      <View style={styles.top}>
        <T variant="h2" center>
          Real creators. Real results
        </T>
        <T center style={{ marginTop: Spacing.sm }}>
          When creating feels easy again, results follow
        </T>
      </View>

      {testimonials.map((t, i) => (
        <Card key={t.name} style={styles.card}>
          <Stars />
          <T style={styles.quote}>{t.text}</T>
          <View style={styles.who}>
            {/* Initials instead of portraits: no photo is presented as a real customer. */}
            <View style={[styles.avatar, { backgroundColor: avatarTints[i % avatarTints.length] }]}>
              <Text style={styles.initial}>{t.name[0]}</Text>
            </View>
            <T variant="cardTitle" style={{ fontSize: 16 }}>
              {t.name}
            </T>
          </View>
        </Card>
      ))}

      <GradientButton label="Sign Up - It’s Free" style={{ marginTop: Spacing.lg }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { marginTop: Spacing.lg, marginBottom: Spacing.lg },
  card: { marginBottom: Spacing.md },
  quote: { marginTop: 10, color: Colors.ink, fontSize: 16, lineHeight: 24 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: Spacing.md },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.ink },
});
