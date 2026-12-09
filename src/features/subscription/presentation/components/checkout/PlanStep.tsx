import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import { GradientButton } from '../../../../auth/presentation/components/GradientButton';
import { type ClaimablePromotion, formatMoney, type Payment, type SubscriptionPlan } from '../../../domain/entities/Payment';
import { FreeGoldOfferCard } from '../FreeGoldOfferCard';

interface PlanStepProps {
  plans: SubscriptionPlan[];
  isLoading: boolean;
  initialPlanCode: string | null;
  /** The member's last payment, when our team rejected it. */
  rejection: Payment | null;
  /** The free-Gold offer, shown above the paid plans while the member can claim it. */
  promotion: ClaimablePromotion | null;
  isClaiming: boolean;
  onClaimPromotion: () => void;
  onContinue: (planCode: string) => void;
}

/** Plan picker: one card per plan, with a per-month price so longer plans read as savings. */
export function PlanStep({
  plans,
  isLoading,
  initialPlanCode,
  rejection,
  promotion,
  isClaiming,
  onClaimPromotion,
  onContinue,
}: PlanStepProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(initialPlanCode);

  // Default to the most popular plan once plans arrive.
  useEffect(() => {
    if (selected || plans.length === 0) return;
    setSelected((plans.find((plan) => plan.isMostPopular) ?? plans[plans.length - 1]).code);
  }, [plans, selected]);

  if (isLoading) {
    return <ActivityIndicator style={styles.loader} color={colors.primaryDark} />;
  }

  const shortest = plans.reduce<SubscriptionPlan | null>((min, plan) => (!min || plan.months < min.months ? plan : min), null);
  const baseMonthly = shortest ? shortest.price / shortest.months : 0;

  return (
    <View style={styles.container}>
      {promotion && (
        <>
          <FreeGoldOfferCard endsAt={promotion.endsAt} isClaiming={isClaiming} onClaim={onClaimPromotion} />
          <View style={styles.or}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>{t('subscription.freeOffer.orPaid')}</Text>
            <View style={styles.orLine} />
          </View>
        </>
      )}

      {rejection && (
        <View style={styles.rejection} accessibilityRole="alert">
          <Ionicons name="alert-circle" size={22} color={colors.danger} />
          <View style={styles.rejectionText}>
            <Text style={styles.rejectionTitle}>{t('subscription.checkout.rejectedTitle')}</Text>
            <Text style={styles.rejectionBody}>
              {rejection.rejectionReason ?? t('subscription.checkout.rejectedFallback')}
            </Text>
          </View>
        </View>
      )}

      {plans.map((plan) => {
        const isSelected = plan.code === selected;
        const monthly = plan.price / plan.months;
        const saving = baseMonthly > 0 ? Math.round((1 - monthly / baseMonthly) * 100) : 0;
        return (
          <Pressable
            key={plan.code}
            onPress={() => setSelected(plan.code)}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`${t('auth.paymentPlans.monthly', { count: plan.months })}, ${formatMoney(plan.price, plan.currency)}`}
          >
            <LinearGradient
              colors={isSelected ? colors.gradients.primary : [colors.surface, colors.surface]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.plan, isSelected && styles.planSelected]}
            >
              {plan.isMostPopular && (
                <View style={styles.ribbon}>
                  <Ionicons name="flame" size={11} color={colors.primary} />
                  <Text style={styles.ribbonText}>{t('auth.paymentPlans.mostPopular')}</Text>
                </View>
              )}
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioDot} />}
              </View>
              <View style={styles.planText}>
                <Text style={styles.planName}>{t('auth.paymentPlans.monthly', { count: plan.months })}</Text>
                <Text style={styles.planMeta}>
                  {t('subscription.checkout.perMonth', { price: formatMoney(Math.round(monthly * 100) / 100, plan.currency) })}
                </Text>
              </View>
              <View style={styles.priceColumn}>
                <Text style={styles.price}>{formatMoney(plan.price, plan.currency)}</Text>
                {saving > 0 && (
                  <View style={[styles.save, isSelected && styles.saveOnGold]}>
                    <Text style={[styles.saveText, isSelected && styles.saveTextOnGold]}>
                      {t('subscription.checkout.save', { percent: saving })}
                    </Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </Pressable>
        );
      })}

      <View style={styles.note}>
        <Ionicons name="shield-checkmark" size={16} color={colors.primaryDark} />
        <Text style={styles.noteText}>{t('subscription.checkout.oneTime')}</Text>
      </View>

      <GradientButton
        label={t('subscription.checkout.continueToPayment')}
        icon="arrow-forward"
        disabled={!selected}
        onPress={() => selected && onContinue(selected)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  loader: {
    marginVertical: spacing.huge,
  },
  or: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  orLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  orText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  rejection: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: 'rgba(211,47,47,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(211,47,47,0.25)',
  },
  rejectionText: {
    flex: 1,
    gap: 2,
  },
  rejectionTitle: {
    ...typography.bodyStrong,
    color: colors.danger,
  },
  rejectionBody: {
    ...typography.body,
    color: colors.text,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg2,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  planSelected: {
    borderColor: colors.primaryDark,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  ribbon: {
    position: 'absolute',
    top: -11,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  ribbonText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  planText: {
    flex: 1,
    gap: 2,
  },
  planName: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.text,
  },
  planMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  priceColumn: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  price: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  save: {
    paddingHorizontal: spacing.xs2,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.secondary,
  },
  saveOnGold: {
    backgroundColor: colors.accent,
  },
  saveText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.onPrimary,
  },
  saveTextOnGold: {
    color: colors.primary,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs2,
    justifyContent: 'center',
    marginVertical: spacing.xs,
  },
  noteText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
