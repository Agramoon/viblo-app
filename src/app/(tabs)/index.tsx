import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { LoopVideo, PhoneMock, Photo } from '@/components/mocks';
import { Card, Dot, GradientButton, Logo, Screen, SectionHeading, Stars, T, Tap } from '@/components/ui';
import { Colors, Fonts, Gradient, Radius, Spacing } from '@/constants/theme';
import { after, before, benefits, stats, steps } from '@/content/site';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <Screen flush>
      <Tap onPress={() => router.navigate('/pricing')} style={styles.promo} rippleColor="rgba(255,255,255,0.25)">
        <Text style={styles.promoText}>
          Limited time: Annual Plan <Text style={styles.promoStrong}>50% OFF</Text>
        </Text>
      </Tap>

      <LinearGradient colors={Gradient.hero} style={styles.hero}>
        <View style={styles.ringA} />
        <View style={styles.ringB} />
        <Dot style={{ top: 228, left: 34 }} />
        <Dot style={{ top: 372, right: 58 }} />

        <View style={styles.nav}>
          <Logo />
          <GradientButton label="Try Viblo" size="sm" style={{ alignSelf: 'auto' }} />
        </View>

        <View style={styles.social}>
          <Stars />
          <T variant="label" style={{ color: Colors.link }}>
            100K+ users worldwide
          </T>
        </View>

        <T variant="display" center>
          Create short form content using AI in seconds
        </T>
        <T center style={styles.heroBody}>
          Auto-clip videos, generate voiceovers and captions with AI, edit on a timeline and export ready-to-post.
        </T>
        <GradientButton label="Sign Up - It’s free" />

        <T variant="label" center style={styles.platformsLabel}>
          Supported platforms
        </T>
        <View style={styles.platforms}>
          {['YouTube Shorts', 'Instagram Reels', 'TikTok'].map((p) => (
            <View key={p} style={styles.platformChip}>
              <Text style={styles.platformText}>{p}</Text>
            </View>
          ))}
        </View>

        <View style={styles.reel}>
          <Photo name="skateStreet" style={styles.reelSide} />
          <PhoneMock width={148} caption="Made in minutes">
            <LoopVideo />
          </PhoneMock>
          <Photo name="surfTube" style={styles.reelSide} />
        </View>
      </LinearGradient>

      <View style={styles.body}>
        <View style={styles.grid}>
          {benefits.map((b, i) => (
            <View key={b.title} style={[styles.cell, i % 2 === 0 && styles.cellLeft, i < 2 && styles.cellTop]}>
              <View style={styles.cellIcon}>
                <View style={styles.cellIconInner} />
              </View>
              <T variant="label" style={styles.cellTitle}>
                {b.title}
              </T>
              <T variant="small">{b.body}</T>
            </View>
          ))}
        </View>

        <SectionHeading title={'How it works,\n3 steps workflow'} subtitle="You focus on ideas — AI handles the heavy work." />
        <GradientButton label="Sign Up - It’s Free" style={{ marginBottom: Spacing.lg }} />

        {steps.map((s, i) => (
          <View key={s.title} style={styles.step}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>{i + 1}</Text>
            </View>
            <T variant="cardTitle" style={{ marginTop: 12 }}>
              {s.title}
            </T>
            <T style={{ marginTop: 6 }}>{s.body}</T>
            <View style={styles.stepArt}>
              <PhoneMock width={112} caption={s.caption}>
                <Photo name={s.photo} style={{ flex: 1, borderRadius: 0 }} />
              </PhoneMock>
            </View>
          </View>
        ))}

        <T variant="label" center style={styles.kicker}>
          Your video creation process — now on autopilot
        </T>
        <T variant="h2" center>
          Before vs after Viblo
        </T>
        <T center style={{ marginTop: Spacing.sm, marginBottom: Spacing.lg }}>
          Viblo doesn’t replace you. It multiplies you.
        </T>

        <Card>
          <T variant="cardTitle">Other Tools</T>
          {before.map((line) => (
            <View key={line} style={styles.listRow}>
              <Text style={[styles.mark, { color: Colors.bad }]}>✕</Text>
              <T style={styles.listText}>{line}</T>
            </View>
          ))}
        </Card>

        <LinearGradient colors={Gradient.sky} style={styles.afterCard}>
          <View style={styles.afterTitle}>
            <Text style={styles.afterWith}>With</Text>
            <View style={styles.afterLogo}>
              <Logo size={17} />
            </View>
          </View>
          {after.map((line) => (
            <View key={line} style={styles.listRow}>
              <Text style={[styles.mark, { color: '#fff' }]}>✓</Text>
              <T style={[styles.listText, { color: '#fff' }]}>{line}</T>
            </View>
          ))}
        </LinearGradient>

        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cta}>
          <T variant="h3" center style={{ color: '#fff' }}>
            Create more videos in less time — powered by AI
          </T>
          <T center style={styles.ctaBody}>
            Auto-clipping, AI voiceovers, instant captions, split-screen layouts, timeline control and one-click export.
          </T>
          <View style={styles.stats}>
            {stats.map((s) => (
              <View key={s.label} style={styles.stat}>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
          <Tap onPress={() => router.navigate('/pricing')} style={styles.ctaBtn}>
            <Text style={styles.ctaBtnText}>See plans</Text>
          </Tap>
        </LinearGradient>
      </View>
    </Screen>
  );
}

const DASH = { borderColor: Colors.dash, borderStyle: 'dashed' } as const;

const styles = StyleSheet.create({
  promo: { backgroundColor: Colors.blue, paddingVertical: 9, alignItems: 'center' },
  promoText: { fontFamily: Fonts.medium, fontSize: 13, color: '#fff' },
  promoStrong: { fontFamily: Fonts.bold, textDecorationLine: 'underline' },
  hero: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl, overflow: 'hidden' },
  ringA: { position: 'absolute', width: 520, height: 520, borderRadius: 260, borderWidth: 1, top: 120, left: -300, ...DASH },
  ringB: { position: 'absolute', width: 520, height: 520, borderRadius: 260, borderWidth: 1, top: 40, right: -330, ...DASH },
  nav: {
    marginTop: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: Radius.pill,
    paddingVertical: 9,
    paddingLeft: 18,
    paddingRight: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  social: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 34, marginBottom: 14 },
  heroBody: { marginTop: 16, marginBottom: 24, paddingHorizontal: Spacing.sm },
  platformsLabel: { marginTop: 36, fontFamily: Fonts.regular },
  platforms: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 },
  platformChip: { backgroundColor: '#fff', borderRadius: Radius.pill, paddingVertical: 7, paddingHorizontal: 14 },
  platformText: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.ink },
  reel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 34 },
  reelSide: { width: 92, height: 150, borderRadius: 14 },
  body: { paddingHorizontal: Spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: Spacing.lg, borderWidth: 1, borderRadius: 2, ...DASH },
  cell: { width: '50%', padding: Spacing.md, paddingVertical: Spacing.lg },
  cellLeft: { borderRightWidth: 1, ...DASH },
  cellTop: { borderBottomWidth: 1, ...DASH },
  cellIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: Colors.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellIconInner: { width: 12, height: 12, borderRadius: 3, backgroundColor: Colors.blueLight, transform: [{ rotate: '45deg' }] },
  cellTitle: { marginTop: 16, marginBottom: 8, fontSize: 13, lineHeight: 17 },
  step: { borderWidth: 1, borderRadius: 2, padding: Spacing.md, marginTop: -1, ...DASH },
  stepNum: { width: 26, height: 26, borderRadius: 7, backgroundColor: Colors.blueLight, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: Fonts.bold, fontSize: 13, color: '#fff' },
  stepArt: { marginTop: Spacing.md, paddingVertical: Spacing.lg, alignItems: 'center', backgroundColor: Colors.tint, borderRadius: Radius.tile },
  kicker: { marginTop: Spacing.xxl, marginBottom: Spacing.sm, color: Colors.link, fontSize: 11 },
  listRow: { flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'flex-start' },
  mark: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 23, width: 16 },
  listText: { flex: 1, color: Colors.ink },
  afterCard: { borderRadius: Radius.card, padding: Spacing.lg - 4, marginTop: Spacing.md },
  afterTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  afterWith: { fontFamily: Fonts.semibold, fontSize: 19, color: '#fff' },
  afterLogo: { backgroundColor: '#fff', borderRadius: Radius.pill, paddingVertical: 5, paddingHorizontal: 11 },
  cta: { borderRadius: Radius.card, padding: Spacing.lg, marginTop: Spacing.xxl },
  ctaBody: { color: 'rgba(255,255,255,0.85)', marginTop: 10 },
  stats: { flexDirection: 'row', marginTop: Spacing.lg, gap: 8 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: Fonts.bold, fontSize: 26, color: '#fff' },
  statLabel: { fontFamily: Fonts.regular, fontSize: 11, lineHeight: 15, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginTop: 2 },
  ctaBtn: { marginTop: Spacing.lg, backgroundColor: '#fff', borderRadius: Radius.pill, paddingVertical: 14, alignItems: 'center', overflow: 'hidden' },
  ctaBtnText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.blueDeep },
});
