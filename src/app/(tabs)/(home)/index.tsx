import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoopVideo, PhoneMock, Photo } from '@/components/mocks';
import { Card, Chevron, Dot, GradientButton, Logo, SectionHeading, Stars, T, TabScreen, Tap } from '@/components/ui';
import { Colors, Fonts, Gradient, Radius, Spacing } from '@/constants/theme';
import { after, allFeatures, before, benefits, platforms, stats, steps, testimonials } from '@/content/site';

const CARD_W = 264;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const openFeature = (slug: string) => router.push({ pathname: '/features/[slug]', params: { slug } });

  return (
    <>
    <TabScreen>
      {/* Paints the status-bar area and top overscroll in the hero colour. */}
      <View style={styles.heroTopFill} />
      <LinearGradient colors={Gradient.hero} style={styles.hero}>
        <View style={styles.ringA} />
        <View style={styles.ringB} />
        <Dot style={{ top: 190, left: 26 }} />
        <Dot style={{ top: 330, right: 44 }} />

        <View style={styles.nav}>
          <Logo />
          <Text style={styles.navTag}>AI video editor</Text>
        </View>

        <View style={styles.social}>
          <Stars />
          <T variant="label" style={{ color: Colors.link }}>
            100K+ users worldwide
          </T>
        </View>

        <T variant="display" center accessibilityRole="header">
          Create short form content using AI in seconds
        </T>
        <T center style={styles.heroBody}>
          Auto-clip videos, generate voiceovers and captions with AI, edit on a timeline and export ready-to-post.
        </T>
        <GradientButton label="Explore features" onPress={() => router.navigate('/features')} />

        <T variant="label" center style={styles.platformsLabel}>
          Supported platforms
        </T>
        <View style={styles.platforms}>
          {platforms.map((p) => (
            <View key={p} style={styles.platformChip}>
              <Text style={styles.platformText}>{p}</Text>
            </View>
          ))}
        </View>

        <View style={styles.reel}>
          <Photo name="skateStreet" style={styles.reelSide} />
          <PhoneMock width={150} caption="Made in minutes">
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
              <PhoneMock width={108} caption={s.caption}>
                <Photo name={s.photo} style={{ flex: 1, borderRadius: 0 }} />
              </PhoneMock>
            </View>
          </View>
        ))}
      </View>

      <SectionHeading title="Feature suite" subtitle="Everything you need to create short-form video at scale." />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + 12}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}>
        {allFeatures.slice(0, 6).map((f) => (
          <Tap key={f.slug} onPress={() => openFeature(f.slug)} style={styles.featureCard} accessibilityLabel={f.title}>
            <Photo name={f.photo} style={styles.featurePhoto} />
            <View style={styles.featureText}>
              <T variant="cardTitle" style={{ fontSize: 16 }}>
                {f.title}
              </T>
              <T variant="small" numberOfLines={2} style={{ marginTop: 3 }}>
                {f.body}
              </T>
            </View>
          </Tap>
        ))}
      </ScrollView>
      <SeeAll label="See all features" onPress={() => router.navigate('/features')} />

      <View style={styles.body}>
        <SectionHeading
          kicker="Your video creation process — now on autopilot"
          title="Before vs after Viblo"
          subtitle="Viblo doesn’t replace you. It multiplies you."
        />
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
              <Logo size={16} />
            </View>
          </View>
          {after.map((line) => (
            <View key={line} style={styles.listRow}>
              <Text style={[styles.mark, { color: '#fff' }]}>✓</Text>
              <T style={[styles.listText, { color: '#fff' }]}>{line}</T>
            </View>
          ))}
        </LinearGradient>
      </View>

      <SectionHeading title="Real creators. Real results" subtitle="When creating feels easy again, results follow" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + 12}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}>
        {testimonials.slice(0, 5).map((t) => (
          <Card key={t.name} style={styles.quoteCard}>
            <Stars size={13} />
            <T numberOfLines={6} style={styles.quote}>
              {t.text}
            </T>
            <T variant="cardTitle" style={{ fontSize: 15, marginTop: 'auto' }}>
              {t.name}
            </T>
          </Card>
        ))}
      </ScrollView>
      <SeeAll label="Read all reviews" onPress={() => router.navigate('/reviews')} />

      <View style={styles.body}>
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
        </LinearGradient>
      </View>
    </TabScreen>
    {/* Soft fade under the status bar. A sibling after the ScrollView, so the ScrollView stays the screen's first child. */}
    <LinearGradient
      pointerEvents="none"
      colors={['rgba(243,243,245,0.96)', 'rgba(243,243,245,0)']}
      style={[styles.statusFade, { height: insets.top + 12 }]}
    />
    </>
  );
}

function SeeAll({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Tap onPress={onPress} style={styles.seeAll} accessibilityRole="link">
      <Text style={styles.seeAllText}>{label}</Text>
      <Chevron color={Colors.link} />
    </Tap>
  );
}

const DASH = { borderColor: Colors.dash, borderStyle: 'dashed' } as const;

const styles = StyleSheet.create({
  statusFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  heroTopFill: { position: 'absolute', top: -1000, left: 0, right: 0, height: 1100, backgroundColor: Colors.heroTop },
  hero: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl, overflow: 'hidden' },
  ringA: { position: 'absolute', width: 520, height: 520, borderRadius: 260, borderWidth: 1, top: 90, left: -310, ...DASH },
  ringB: { position: 'absolute', width: 520, height: 520, borderRadius: 260, borderWidth: 1, top: 10, right: -340, ...DASH },
  nav: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: Radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navTag: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink45 },
  social: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 30, marginBottom: 12 },
  heroBody: { marginTop: 14, marginBottom: 22, paddingHorizontal: Spacing.sm },
  platformsLabel: { marginTop: 30, fontFamily: Fonts.regular },
  platforms: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 },
  platformChip: { backgroundColor: '#fff', borderRadius: Radius.pill, paddingVertical: 7, paddingHorizontal: 13 },
  platformText: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.ink },
  reel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 30 },
  reelSide: { width: 96, height: 156, borderRadius: 16 },
  body: { paddingHorizontal: Spacing.md, backgroundColor: Colors.bg },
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
  carousel: { paddingHorizontal: Spacing.md, gap: 12 },
  featureCard: { width: CARD_W, backgroundColor: Colors.card, borderRadius: Radius.card, overflow: 'hidden' },
  featurePhoto: { height: 150, borderRadius: 0 },
  featureText: { padding: 14 },
  seeAll: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14, paddingVertical: 8 },
  seeAllText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.link },
  listRow: { flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'flex-start' },
  mark: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 22, width: 16 },
  listText: { flex: 1, color: Colors.ink },
  afterCard: { borderRadius: Radius.card, padding: 18, marginTop: Spacing.md },
  afterTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  afterWith: { fontFamily: Fonts.semibold, fontSize: 18, color: '#fff' },
  afterLogo: { backgroundColor: '#fff', borderRadius: Radius.pill, paddingVertical: 5, paddingHorizontal: 11 },
  quoteCard: { width: CARD_W, height: 210 },
  quote: { marginTop: 10, color: Colors.ink },
  cta: { borderRadius: Radius.card, padding: Spacing.lg, marginTop: Spacing.xxl },
  ctaBody: { color: 'rgba(255,255,255,0.85)', marginTop: 10 },
  stats: { flexDirection: 'row', marginTop: Spacing.lg, gap: 8 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: Fonts.bold, fontSize: 26, color: '#fff' },
  statLabel: { fontFamily: Fonts.regular, fontSize: 11, lineHeight: 15, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginTop: 2 },
});
