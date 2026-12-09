import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { GradientButton } from '../../../auth/presentation/components/GradientButton';
import { daysUntil, formatOfferDate } from '../../domain/entities/Payment';

type IconName = keyof typeof Ionicons.glyphMap;

const PERKS: { icon: IconName; key: string }[] = [
  { icon: 'card', key: 'noPayment' },
  { icon: 'document-text', key: 'noSlip' },
  { icon: 'flash', key: 'instant' },
];

interface FreeGoldOfferCardProps {
  /** When the free Gold ends (ISO). */
  endsAt: string;
  isClaiming: boolean;
  onClaim: () => void;
}

/**
 * The launch promotion: a black-and-gold ticket with a pulsing gift, a light sweep across it,
 * and one button that makes the member Gold for free until the offer's end date.
 */
export function FreeGoldOfferCard({ endsAt, isClaiming, onClaim }: FreeGoldOfferCardProps) {
  const { t } = useTranslation();
  const pulse = useSharedValue(1);
  const sweep = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 850, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) })
      ),
      -1
    );
    sweep.value = withRepeat(withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.cubic) }), -1);
    return () => {
      cancelAnimation(pulse);
      cancelAnimation(sweep);
    };
  }, [pulse, sweep]);

  const giftStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const shineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -200 + sweep.value * 700 }, { rotate: '20deg' }],
  }));

  const date = formatOfferDate(endsAt);
  const days = daysUntil(endsAt);

  return (
    <LinearGradient colors={['#2E2E2E', '#0B0B0B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <Animated.View pointerEvents="none" style={[styles.shine, shineStyle]} />

      <View style={styles.topRow}>
        <LinearGradient colors={colors.gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.badge}>
          <Ionicons name="sparkles" size={12} color={colors.onPrimary} />
          <Text style={styles.badgeText}>{t('subscription.freeOffer.badge')}</Text>
        </LinearGradient>
        <Animated.View style={[styles.gift, giftStyle]}>
          <LinearGradient colors={colors.gradients.primary} style={styles.giftInner}>
            <Ionicons name="gift" size={26} color={colors.onPrimary} />
          </LinearGradient>
        </Animated.View>
      </View>

      <Text style={styles.kicker}>{t('subscription.freeOffer.kicker')}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {t('subscription.freeOffer.title')}
      </Text>
      <Text style={styles.subtitle}>{t('subscription.freeOffer.subtitle', { date })}</Text>

      <View style={styles.daysPill}>
        <Ionicons name="calendar" size={14} color={colors.primary} />
        <Text style={styles.daysText}>{t('subscription.freeOffer.daysOfGold', { count: days })}</Text>
      </View>

      <View style={styles.divider}>
        <View style={[styles.notch, styles.notchLeft]} />
        <View style={styles.dash} />
        <View style={[styles.notch, styles.notchRight]} />
      </View>

      <View style={styles.perks}>
        {PERKS.map((perk) => (
          <View key={perk.key} style={styles.perk}>
            <Ionicons name={perk.icon} size={14} color={colors.primary} />
            <Text style={styles.perkText}>{t(`subscription.freeOffer.perks.${perk.key}`)}</Text>
          </View>
        ))}
      </View>

      <GradientButton label={t('subscription.freeOffer.claim')} icon="gift" isLoading={isClaiming} onPress={onClaim} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(254,196,22,0.55)',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  glowTop: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(254,196,22,0.18)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -90,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(254,220,115,0.08)',
  },
  shine: {
    position: 'absolute',
    top: -60,
    bottom: -60,
    width: 60,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    color: colors.onPrimary,
    textTransform: 'uppercase',
  },
  gift: {
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 16,
    elevation: 8,
  },
  giftInner: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: spacing.xs,
  },
  title: {
    fontSize: 48,
    lineHeight: 54,
    fontWeight: '900',
    letterSpacing: 2,
    color: colors.primary,
    textShadowColor: 'rgba(254,196,22,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  subtitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.85)',
  },
  daysPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(254,196,22,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(254,196,22,0.35)',
  },
  daysText: {
    ...typography.caption,
    fontWeight: '800',
    color: colors.primary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.sm,
    marginHorizontal: -spacing.xl,
  },
  notch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.background,
  },
  notchLeft: {
    marginLeft: -10,
  },
  notchRight: {
    marginRight: -10,
  },
  dash: {
    flex: 1,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: spacing.sm,
  },
  perks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  perk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  perkText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '700',
  },
});
