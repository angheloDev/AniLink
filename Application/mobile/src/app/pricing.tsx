import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Check, Eye, Lock, Sparkles } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, BackHandler, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { ScreenHeader } from '../components/ScreenHeader';
import { Text } from '../components/Text';
import { formatPeso } from '../lib/format';
import { DEMO_UNLOCKED, maxSavingsPercent, plansFor, priceFor, quarterlySavings, type BillingPeriod, type Plan, type PlanRole } from '../lib/plans';
import { useCurrentUser } from '../store/auth';
import { usePlanIntro } from '../store/planIntro';
import { useTheme } from '../theme/useTheme';

export default function Pricing() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useCurrentUser();
  const [role, setRole] = useState<PlanRole>(user.role === 'farmer' ? 'farmer' : 'buyer');
  const [period, setPeriod] = useState<BillingPeriod>('monthly');
  // Shown right after sign-up (intro=1): no way back, and "continue in preview mode" is the only way into the app.
  const intro = useLocalSearchParams<{ intro?: string }>().intro === '1';

  useEffect(() => {
    if (!intro) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [intro]);

  async function continueInPreview() {
    await usePlanIntro.getState().finish(user.id);
    router.replace('/(tabs)/home');
  }

  // Display only for now: subscriptions are not live, and nothing is locked during the demo.
  const showSoon = () => Alert.alert(t('pricing.soonTitle'), t('pricing.soonBody'));

  return (
    <View testID="pricing-screen" style={{ flex: 1, backgroundColor: colors.bg }}>
      {intro ? (
        <>
          <Stack.Screen options={{ gestureEnabled: false }} />
          <ScreenHeader noBack title={t('pricing.introTitle')} subtitle={t('pricing.introSub')} />
        </>
      ) : (
        <ScreenHeader title={t('pricing.title')} subtitle={t('pricing.sub')} />
      )}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: intro ? 24 : insets.bottom + 32, gap: 14 }}>
        {DEMO_UNLOCKED ? (
          <View testID="pricing-demo-banner" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.sun, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 }}>
            <Sparkles size={18} color="#1F1E1B" />
            <Text variant="label" style={{ flex: 1, color: '#1F1E1B' }}>
              {t('pricing.demoBanner')}
            </Text>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip testID="role-toggle-farmer" label={t('pricing.forFarmers')} selected={role === 'farmer'} onPress={() => setRole('farmer')} />
          <Chip testID="role-toggle-buyer" label={t('pricing.forBuyers')} selected={role === 'buyer'} onPress={() => setRole('buyer')} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Chip testID="period-monthly" label={t('pricing.monthly')} selected={period === 'monthly'} onPress={() => setPeriod('monthly')} />
          <Chip testID="period-quarterly" label={t('pricing.quarterly', { pct: maxSavingsPercent(role) })} selected={period === 'quarterly'} onPress={() => setPeriod('quarterly')} />
        </View>

        {plansFor(role).map((plan) => (
          <PlanCard key={plan.id} plan={plan} period={period} onChoose={showSoon} />
        ))}

        <Card testID="pricing-preview" style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Eye size={20} color={colors.muted} />
            <Text variant="subtitle" style={{ flex: 1 }}>
              {t('pricing.preview.title')}
            </Text>
          </View>
          <FeatureRow label={t('pricing.preview.can')} />
          <FeatureRow label={t('pricing.preview.cannot')} locked />
        </Card>

        <Text variant="caption" center>
          {t('pricing.roleNote')}
        </Text>
      </ScrollView>
      {intro ? (
        <View
          testID="pricing-intro-footer"
          style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, gap: 8, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Lock size={14} color={colors.muted} />
            <Text variant="caption" style={{ flex: 1 }}>
              {t('pricing.previewNote')}
            </Text>
          </View>
          <Button testID="continue-preview" label={t('pricing.continuePreview')} variant="ghost" icon={<Eye size={18} color={colors.text} />} onPress={continueInPreview} />
        </View>
      ) : null}
    </View>
  );
}

function PlanCard({ plan, period, onChoose }: { plan: Plan; period: BillingPeriod; onChoose: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const name = t(`pricing.plans.${plan.id}.name`);
  return (
    <Card testID={`plan-${plan.id}`} style={{ gap: 12, borderColor: plan.highlight ? colors.eyebrow : colors.border, borderWidth: plan.highlight ? 2 : 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text variant="title">{name}</Text>
            {plan.highlight ? <Badge label={t('pricing.bestValue')} tone="sun" /> : null}
          </View>
          <Text variant="caption">{t(`pricing.plans.${plan.id}.for`)}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text testID={`price-${plan.id}`} variant="price">
            {formatPeso(priceFor(plan, period))}
          </Text>
          <Text variant="caption">{period === 'monthly' ? t('pricing.perMonth') : t('pricing.perQuarter')}</Text>
        </View>
      </View>
      {period === 'quarterly' ? <Badge label={t('pricing.save', { amount: formatPeso(quarterlySavings(plan)) })} tone="success" /> : null}
      <View style={{ gap: 8 }}>
        {plan.features.map((f) => (
          <FeatureRow key={f.key} label={t(`pricing.features.${f.key}`)} locked={f.locked} soon={f.soon} />
        ))}
      </View>
      <Button testID={`choose-${plan.id}`} label={t('pricing.choose', { plan: name })} variant={plan.highlight ? 'primary' : 'ghost'} onPress={onChoose} />
    </Card>
  );
}

function FeatureRow({ label, locked, soon }: { label: string; locked?: boolean; soon?: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      {locked ? <Lock size={16} color={colors.muted} /> : <Check size={16} color={colors.eyebrow} />}
      <Text variant="body" color={locked ? 'muted' : 'text'} style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>
        {label}
      </Text>
      {soon ? <Badge label={t('pricing.comingSoon')} tone="neutral" /> : null}
    </View>
  );
}
