import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors, spacing, typography } from '../../../../../shared/theme';

const STEPS = ['plan', 'payment', 'review'] as const;

interface StepProgressProps {
  /** 0 = choosing a plan, 1 = paying, 2 = under review / done. */
  current: number;
}

/** The three-stage tracker in the checkout header: Plan → Payment → Review. */
export function StepProgress({ current }: StepProgressProps) {
  const { t } = useTranslation();

  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityLabel={t('subscription.checkout.progress', { step: current + 1, total: STEPS.length })}
    >
      {STEPS.map((key, index) => {
        const isDone = index < current;
        const isActive = index === current;
        return (
          <View key={key} style={styles.item}>
            {index > 0 && <View style={[styles.line, index <= current && styles.lineDone]} />}
            <View style={[styles.dot, (isDone || isActive) && styles.dotActive]}>
              {isDone ? (
                <Ionicons name="checkmark" size={14} color={colors.onPrimary} />
              ) : (
                <Text style={[styles.dotText, isActive && styles.dotTextActive]}>{index + 1}</Text>
              )}
            </View>
            <Text style={[styles.label, (isDone || isActive) && styles.labelActive]}>
              {t(`subscription.checkout.steps.${key}`)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  line: {
    position: 'absolute',
    top: 13,
    right: '50%',
    width: '100%',
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  lineDone: {
    backgroundColor: colors.primary,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#262626',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  dotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dotText: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '700',
  },
  dotTextActive: {
    color: colors.onPrimary,
  },
  label: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.55)',
  },
  labelActive: {
    color: colors.textInverse,
  },
});
