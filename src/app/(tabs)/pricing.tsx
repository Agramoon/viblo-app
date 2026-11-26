import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Segmented } from '@/components/segmented';
import { Card, GradientButton, OutlineButton, Screen, T } from '@/components/ui';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { plans } from '@/content/site';

type Billing = 'monthly' | 'annual';

const price = (monthly: number, billing: Billing) => {
  const n = billing === 'annual' ? monthly / 2 : monthly;
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
};

export default function PricingScreen() {
  const [billing, setBilling] = useState<Billing>('monthly');

  return (
    <Screen>
      <View style={styles.top}>
        <T variant="h2" center>
          Start creating with Viblo
        </T>
        <T center style={{ marginTop: Spacing.sm }}>
          Cancel anytime, no long-term commitment and no hidden fees
        </T>
      </View>

      <Segmented
        value={billing}
        onChange={setBilling}
        options={[
          { value: 'monthly', label: 'Monthly' },
          { value: 'annual', label: 'Annually −50%' },
        ]}
      />

      {plans.map((plan) => (
        <Card key={plan.id} style={[styles.plan, plan.popular && styles.planPopular]}>
          {plan.popular ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>MOST POPULAR</Text>
            </View>
          ) : null}
          <T variant="cardTitle">{plan.name} Plan</T>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{price(plan.monthly, billing)}</Text>
            <T style={{ marginBottom: 6 }}> /month</T>
          </View>
          {billing === 'annual' ? <T variant="small">Billed annually · was ${plan.monthly}/month</T> : null}

          <T variant="label" style={styles.included}>
            What’s included
          </T>
          {plan.included.map((line) => (
            <View key={line} style={styles.row}>
              <Text style={styles.check}>✓</Text>
              <T style={{ flex: 1, color: Colors.ink }}>{line}</T>
            </View>
          ))}

          <View style={{ marginTop: Spacing.lg }}>
            {plan.popular ? (
              <GradientButton label={`Go ${plan.name}`} style={{ alignSelf: 'stretch' }} />
            ) : (
              <OutlineButton label={`Go ${plan.name}`} />
            )}
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { marginTop: Spacing.lg, marginBottom: Spacing.lg },
  plan: { marginTop: Spacing.md },
  planPopular: { borderWidth: 2, borderColor: Colors.blueLight },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.blueDeep,
    borderRadius: Radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  badgeText: { fontFamily: Fonts.semibold, fontSize: 10, letterSpacing: 0.5, color: '#fff' },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 8 },
  price: { fontFamily: Fonts.bold, fontSize: 40, lineHeight: 46, color: Colors.ink, letterSpacing: -1 },
  included: { marginTop: Spacing.lg, color: Colors.ink45 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  check: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 23, color: Colors.blueDeep, width: 16 },
});
