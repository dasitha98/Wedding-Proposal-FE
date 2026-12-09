import { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import { GradientButton } from '../../../../auth/presentation/components/GradientButton';
import { formatMoney, type Payment } from '../../../domain/entities/Payment';

type IconName = keyof typeof Ionicons.glyphMap;

interface ReviewStepProps {
  payment: Payment;
  isRefreshing: boolean;
  onRefresh: () => void;
  onReplaceSlip: () => void;
  onDone: () => void;
}

/** "We've got your slip": a pulsing badge and a timeline that shows where the payment is. */
export function ReviewStep({ payment, isRefreshing, onRefresh, onReplaceSlip, onDone }: ReviewStepProps) {
  const { t } = useTranslation();
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(pulse);
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 0.6 }],
  }));

  const timeline: { icon: IconName; title: string; state: 'done' | 'active' | 'todo' }[] = [
    { icon: 'receipt', title: t('subscription.checkout.review.ordered'), state: 'done' },
    { icon: 'cloud-done', title: t('subscription.checkout.review.uploaded'), state: 'done' },
    { icon: 'search', title: t('subscription.checkout.review.checking'), state: 'active' },
    { icon: 'diamond', title: t('subscription.checkout.review.activated'), state: 'todo' },
  ];

  const isImage = payment.slipContentType?.startsWith('image/') ?? false;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.badgeWrap}>
          <Animated.View style={[styles.ring, ringStyle]} />
          <LinearGradient colors={colors.gradients.primary} style={styles.badge}>
            <Ionicons name="hourglass" size={34} color={colors.onPrimary} />
          </LinearGradient>
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {t('subscription.checkout.review.title')}
        </Text>
        <Text style={styles.subtitle}>{t('subscription.checkout.review.subtitle')}</Text>
      </View>

      <View style={styles.timeline}>
        {timeline.map((item, index) => (
          <View key={item.title} style={styles.timelineRow}>
            <View style={styles.timelineRail}>
              <View
                style={[
                  styles.timelineDot,
                  item.state === 'done' && styles.timelineDotDone,
                  item.state === 'active' && styles.timelineDotActive,
                ]}
              >
                <Ionicons
                  name={item.state === 'done' ? 'checkmark' : item.icon}
                  size={14}
                  color={item.state === 'todo' ? colors.textMuted : colors.onPrimary}
                />
              </View>
              {index < timeline.length - 1 && (
                <View style={[styles.timelineLine, item.state === 'done' && styles.timelineLineDone]} />
              )}
            </View>
            <Text style={[styles.timelineText, item.state === 'todo' && styles.timelineTextTodo]}>{item.title}</Text>
          </View>
        ))}
      </View>

      <View style={styles.receipt}>
        {isImage && payment.slipUrl ? (
          <Image source={{ uri: payment.slipUrl }} style={styles.thumb} accessibilityIgnoresInvertColors />
        ) : (
          <View style={[styles.thumb, styles.thumbPdf]}>
            <Ionicons name="document-text" size={26} color={colors.danger} />
          </View>
        )}
        <View style={styles.receiptText}>
          <Text style={styles.receiptLabel}>{t('subscription.checkout.reference')}</Text>
          <Text style={styles.receiptValue}>{payment.orderReference}</Text>
          <Text style={styles.receiptMeta}>
            {formatMoney(payment.amount, payment.currency)} · {t('subscription.checkout.goldPlan', { count: payment.months })}
          </Text>
        </View>
      </View>

      <GradientButton label={t('subscription.checkout.done')} icon="checkmark" onPress={onDone} />
      <View style={styles.links}>
        <Pressable onPress={onRefresh} disabled={isRefreshing} hitSlop={8} accessibilityRole="button">
          <Text style={styles.link}>
            {isRefreshing ? t('subscription.checkout.review.checkingNow') : t('subscription.checkout.review.checkStatus')}
          </Text>
        </Pressable>
        <Pressable onPress={onReplaceSlip} hitSlop={8} accessibilityRole="button">
          <Text style={styles.link}>{t('subscription.checkout.review.replace')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  badgeWrap: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  ring: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
  },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  timeline: {
    padding: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timelineRail: {
    alignItems: 'center',
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timelineDotDone: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  timelineDotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timelineLine: {
    width: 2,
    height: 18,
    backgroundColor: colors.border,
  },
  timelineLineDone: {
    backgroundColor: colors.accent,
  },
  timelineText: {
    ...typography.bodyStrong,
    color: colors.text,
    paddingTop: 4,
  },
  timelineTextTodo: {
    color: colors.textMuted,
    fontWeight: '400',
  },
  receipt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 56,
    height: 72,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  thumbPdf: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptText: {
    flex: 1,
    gap: 1,
  },
  receiptLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  receiptValue: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
    color: colors.text,
  },
  receiptMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl2,
  },
  link: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
    textDecorationLine: 'underline',
  },
});
