import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import { GradientButton } from '../../../../auth/presentation/components/GradientButton';
import {
  formatMoney,
  type PaymentMethod,
  type PaymentMethodOption,
  type SubscriptionPlan,
} from '../../../domain/entities/Payment';

interface MethodStepProps {
  plan: SubscriptionPlan | null;
  methods: PaymentMethodOption[];
  isSubmitting: boolean;
  onChangePlan: () => void;
  onContinue: (method: PaymentMethod) => void;
}

/**
 * How to pay. Every method goes through the same checkout; card shows as "coming soon"
 * until the backend reports a card provider as available.
 */
export function MethodStep({ plan, methods, isSubmitting, onChangePlan, onContinue }: MethodStepProps) {
  const { t } = useTranslation();
  const isAvailable = (method: PaymentMethod) => methods.some((option) => option.method === method && option.isAvailable);
  const [selected, setSelected] = useState<PaymentMethod | null>(
    isAvailable('card') ? 'card' : isAvailable('bankTransfer') ? 'bankTransfer' : null
  );

  return (
    <View style={styles.container}>
      {plan && (
        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Ionicons name="diamond" size={18} color={colors.primary} />
          </View>
          <View style={styles.summaryText}>
            <Text style={styles.summaryLabel}>{t('subscription.checkout.goldPlan', { count: plan.months })}</Text>
            <Text style={styles.summaryPrice}>{formatMoney(plan.price, plan.currency)}</Text>
          </View>
          <Pressable onPress={onChangePlan} hitSlop={8} accessibilityRole="button">
            <Text style={styles.change}>{t('subscription.checkout.change')}</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.heading}>{t('subscription.checkout.chooseMethod')}</Text>

      <CardMethodTile
        isAvailable={isAvailable('card')}
        isSelected={selected === 'card'}
        onPress={() => setSelected('card')}
      />
      <BankMethodTile
        isAvailable={isAvailable('bankTransfer')}
        isSelected={selected === 'bankTransfer'}
        onPress={() => setSelected('bankTransfer')}
      />

      <GradientButton
        label={
          selected === 'bankTransfer'
            ? t('subscription.checkout.continueBank')
            : plan
              ? t('subscription.checkout.payAmount', { amount: formatMoney(plan.price, plan.currency) })
              : t('auth.paymentPlans.continue')
        }
        icon={selected === 'bankTransfer' ? 'arrow-forward' : 'lock-closed'}
        isLoading={isSubmitting}
        disabled={!selected}
        onPress={() => selected && onContinue(selected)}
      />
    </View>
  );
}

interface TileProps {
  isAvailable: boolean;
  isSelected: boolean;
  onPress: () => void;
}

/** A black "credit card" with a chip and masked number: instantly reads as card payment. */
function CardMethodTile({ isAvailable, isSelected, onPress }: TileProps) {
  const { t } = useTranslation();
  return (
    <Pressable
      onPress={onPress}
      disabled={!isAvailable}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled: !isAvailable }}
      accessibilityLabel={`${t('subscription.checkout.card.title')}${isAvailable ? '' : `, ${t('subscription.checkout.comingSoon')}`}`}
    >
      <LinearGradient
        colors={['#2B2B2B', '#0A0A0A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.creditCard, isSelected && styles.tileSelected, !isAvailable && styles.tileDisabled]}
      >
        <View style={styles.cardTop}>
          <LinearGradient colors={colors.gradients.primary} style={styles.chip}>
            <View style={styles.chipLine} />
            <View style={[styles.chipLine, styles.chipLineVertical]} />
          </LinearGradient>
          <Ionicons name="wifi" size={22} color="rgba(255,255,255,0.7)" style={styles.contactless} />
          {!isAvailable && (
            <View style={styles.soonPill}>
              <Ionicons name="time" size={12} color={colors.onPrimary} />
              <Text style={styles.soonText}>{t('subscription.checkout.comingSoon')}</Text>
            </View>
          )}
        </View>
        <Text style={styles.cardNumber}>••••  ••••  ••••  ••••</Text>
        <View style={styles.cardBottom}>
          <View>
            <Text style={styles.cardTitle}>{t('subscription.checkout.card.title')}</Text>
            <Text style={styles.cardSubtitle}>{t('subscription.checkout.card.subtitle')}</Text>
          </View>
          <View style={styles.brands}>
            <View style={[styles.brandCircle, styles.brandLeft]} />
            <View style={[styles.brandCircle, styles.brandRight]} />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

function BankMethodTile({ isAvailable, isSelected, onPress }: TileProps) {
  const { t } = useTranslation();
  return (
    <Pressable
      onPress={onPress}
      disabled={!isAvailable}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled: !isAvailable }}
      accessibilityLabel={t('subscription.checkout.bank.title')}
    >
      <View style={[styles.bankTile, isSelected && styles.bankTileSelected, !isAvailable && styles.tileDisabled]}>
        <LinearGradient colors={colors.gradients.primary} style={styles.bankIcon}>
          <Ionicons name="business" size={24} color={colors.onPrimary} />
        </LinearGradient>
        <View style={styles.bankText}>
          <View style={styles.bankTitleRow}>
            <Text style={styles.bankTitle}>{t('subscription.checkout.bank.title')}</Text>
            {isAvailable && (
              <View style={styles.availablePill}>
                <Text style={styles.availableText}>{t('subscription.checkout.available')}</Text>
              </View>
            )}
          </View>
          <Text style={styles.bankSubtitle}>{t('subscription.checkout.bank.subtitle')}</Text>
          <View style={styles.bankSteps}>
            <Ionicons name="swap-horizontal" size={13} color={colors.primaryDark} />
            <Text style={styles.bankStepText}>{t('subscription.checkout.bank.stepTransfer')}</Text>
            <Ionicons name="chevron-forward" size={12} color={colors.textMuted} />
            <Ionicons name="cloud-upload" size={13} color={colors.primaryDark} />
            <Text style={styles.bankStepText}>{t('subscription.checkout.bank.stepUpload')}</Text>
          </View>
        </View>
        <View style={[styles.radio, isSelected && styles.radioSelected]}>
          {isSelected && <Ionicons name="checkmark" size={14} color={colors.onPrimary} />}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  summaryIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: {
    flex: 1,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  summaryPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  change: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
  heading: {
    ...typography.bodyStrong,
    color: colors.text,
    marginTop: spacing.xs,
  },
  creditCard: {
    borderRadius: radii.md + 2,
    padding: spacing.lg,
    minHeight: 170,
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  tileSelected: {
    borderColor: colors.primary,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  tileDisabled: {
    opacity: 0.75,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    width: 40,
    height: 30,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  chipLineVertical: {
    width: 1,
    height: '100%',
  },
  contactless: {
    marginLeft: spacing.md,
    transform: [{ rotate: '90deg' }],
  },
  soonPill: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  soonText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.onPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  cardNumber: {
    fontSize: 20,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
    marginVertical: spacing.md,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...typography.bodyStrong,
    color: colors.textInverse,
  },
  cardSubtitle: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.6)',
  },
  brands: {
    flexDirection: 'row',
  },
  brandCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  brandLeft: {
    backgroundColor: 'rgba(254,196,22,0.9)',
  },
  brandRight: {
    marginLeft: -10,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  bankTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.md + 2,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  bankTileSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(254,196,22,0.08)',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
  bankIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankText: {
    flex: 1,
    gap: 3,
  },
  bankTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs2,
  },
  bankTitle: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.text,
  },
  availablePill: {
    paddingHorizontal: spacing.xs2,
    paddingVertical: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  availableText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  bankSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  bankSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  bankStepText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
});
