import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import { GradientButton } from '../../../../auth/presentation/components/GradientButton';

interface GoldActiveStepProps {
  /** "success" right after approval; "active" when opening the flow while already Gold. */
  variant: 'success' | 'active';
  paidUntil: string | null;
  onExtend: () => void;
  onDone: () => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

/** The black-and-gold membership card: celebrates a new Gold member, or shows an active one. */
export function GoldActiveStep({ variant, paidUntil, onExtend, onDone }: GoldActiveStepProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(variant === 'success' ? 0.6 : 1);

  useEffect(() => {
    if (variant === 'success') scale.value = withDelay(120, withSpring(1, { damping: 9, stiffness: 140 }));
  }, [variant, scale]);

  const crownStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#262626', '#000000']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.glow} />
        <Animated.View style={crownStyle}>
          <LinearGradient colors={colors.gradients.primary} style={styles.crown}>
            <Ionicons name="diamond" size={36} color={colors.onPrimary} />
          </LinearGradient>
        </Animated.View>
        <Text style={styles.cardKicker}>{t('subscription.checkout.gold.kicker')}</Text>
        <Text style={styles.cardTitle} accessibilityRole="header">
          {variant === 'success' ? t('subscription.checkout.gold.successTitle') : t('subscription.checkout.gold.activeTitle')}
        </Text>
        {paidUntil && (
          <View style={styles.untilPill}>
            <Ionicons name="calendar" size={14} color={colors.primary} />
            <Text style={styles.untilText}>{t('subscription.checkout.gold.until', { date: formatDate(paidUntil) })}</Text>
          </View>
        )}
      </LinearGradient>

      <Text style={styles.body}>{t('subscription.checkout.gold.body')}</Text>

      <GradientButton
        label={variant === 'success' ? t('subscription.checkout.gold.explore') : t('subscription.checkout.done')}
        icon={variant === 'success' ? 'sparkles' : 'checkmark'}
        onPress={onDone}
      />
      <GradientButton label={t('subscription.checkout.gold.extend')} icon="add-circle" variant="outline" onPress={onExtend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  card: {
    alignItems: 'center',
    borderRadius: radii.lg,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(254,196,22,0.18)',
  },
  crown: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  cardKicker: {
    ...typography.caption,
    color: colors.primary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    fontWeight: '800',
  },
  cardTitle: {
    ...typography.h1,
    color: colors.textInverse,
    textAlign: 'center',
  },
  untilPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs2,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(254,196,22,0.5)',
  },
  untilText: {
    ...typography.caption,
    color: colors.textInverse,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
