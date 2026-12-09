import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';

import { SRI_LANKA } from '../../../discover/domain/entities/FilterOptions';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { GradientButton } from '../../../auth/presentation/components/GradientButton';

interface PaymentPlan {
  months: 1 | 2 | 3;
  price: number;
}

const SRI_LANKA_PLANS: PaymentPlan[] = [
  { months: 1, price: 2500 },
  { months: 2, price: 4000 },
  { months: 3, price: 6500 },
];

const INTERNATIONAL_PLANS: PaymentPlan[] = [
  { months: 1, price: 3500 },
  { months: 2, price: 5999 },
  { months: 3, price: 7999 },
];

function formatPrice(price: number, isSriLanka: boolean): string {
  const amount = price.toLocaleString('en-US');
  return isSriLanka ? `Rs. ${amount}` : `$${amount}`;
}

interface PaymentPlansModalProps {
  visible: boolean;
  country?: string | null;
  onClose: () => void;
  onSelectPlan?: (plan: PaymentPlan) => void;
}

/** Gold membership plan picker — pricing is chosen by the user's residency country (Sri Lanka vs. everywhere else). UI only, no payment processing. */
export function PaymentPlansModal({ visible, country, onClose, onSelectPlan }: PaymentPlansModalProps) {
  const { t } = useTranslation();
  const isSriLanka = country === SRI_LANKA;
  const plans = isSriLanka ? SRI_LANKA_PLANS : INTERNATIONAL_PLANS;
  const [selectedMonths, setSelectedMonths] = useState<PaymentPlan['months']>(plans[plans.length - 1].months);

  const handleContinue = () => {
    const plan = plans.find((candidate) => candidate.months === selectedMonths);
    if (plan) {
      onSelectPlan?.(plan);
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={40} tint="dark" style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />

        <View style={styles.card}>
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Pressable>

          <View style={styles.iconBadge}>
            <Ionicons name="star" size={26} color={colors.primaryDark} />
          </View>

          <Text style={styles.title}>{t('auth.paymentPlans.title')}</Text>
          <Text style={styles.subtitle}>{t('auth.paymentPlans.subtitle')}</Text>

          <View style={styles.list}>
            {plans.map((plan, index) => {
              const isSelected = plan.months === selectedMonths;
              const isBestValue = index === plans.length - 1;
              return (
                <Pressable
                  key={plan.months}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => setSelectedMonths(plan.months)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={styles.rowText}>
                    <View style={styles.rowLabelLine}>
                      <Text style={[styles.planLabel, isSelected && styles.planLabelSelected]}>
                        {t('auth.paymentPlans.monthly', { count: plan.months })}
                      </Text>
                      {isBestValue && (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>{t('auth.paymentPlans.mostPopular')}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.planMeta, isSelected && styles.planMetaSelected]}>
                      {t('auth.paymentPlans.perPlan')}
                    </Text>
                  </View>
                  <Text style={[styles.price, isSelected && styles.priceSelected]}>
                    {formatPrice(plan.price, isSriLanka)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <GradientButton label={t('auth.paymentPlans.continue')} onPress={handleContinue} />
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl2,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl2,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  list: {
    width: '100%',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  rowSelected: {
    backgroundColor: colors.primary,
  },
  rowText: {
    gap: 2,
  },
  rowLabelLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  planLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  planLabelSelected: {
    color: colors.onPrimary,
  },
  planMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  planMetaSelected: {
    color: colors.onPrimary,
    opacity: 0.75,
  },
  price: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  priceSelected: {
    color: colors.onPrimary,
  },
  badge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.secondary,
  },
  badgeText: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
