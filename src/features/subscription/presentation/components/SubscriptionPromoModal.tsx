import { useEffect } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { GradientButton } from '../../../auth/presentation/components/GradientButton';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { useGetPromotionQuery } from '../../data/api/subscriptionApi';
import { claimable, formatOfferDate } from '../../domain/entities/Payment';

/** Where the prompt was opened from — picks the headline; the benefits stay the same. */
export type SubscriptionPromptReason = 'requestSent' | 'lockedContent' | 'messaging';

type IconName = keyof typeof Ionicons.glyphMap;

const BENEFITS: { icon: IconName; key: string }[] = [
  { icon: 'mail-open', key: 'responses' },
  { icon: 'images', key: 'profiles' },
  { icon: 'call', key: 'contact' },
  { icon: 'chatbubbles', key: 'messaging' },
  { icon: 'sparkles', key: 'matchmaking' },
];

interface SubscriptionPromoModalProps {
  visible: boolean;
  reason: SubscriptionPromptReason;
  onSubscribe: () => void;
  onClose: () => void;
}

/**
 * The eye-catching "go Gold" sheet shown wherever a free member hits a subscription wall:
 * right after sending a request, on locked profile content, and on locked messaging.
 */
export function SubscriptionPromoModal({ visible, reason, onSubscribe, onClose }: SubscriptionPromoModalProps) {
  const { t } = useTranslation();
  const glow = useSharedValue(1);
  const promotion = claimable(useGetPromotionQuery(undefined, { skip: !visible }).data);

  useEffect(() => {
    if (!visible) return;
    glow.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 900, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) })
      ),
      -1
    );
    return () => cancelAnimation(glow);
  }, [visible, glow]);

  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: glow.value }] }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={40} tint="dark" style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('common.close')} />

        <View style={styles.card} accessibilityViewIsModal>
          <LinearGradient colors={['#1A1A1A', '#000000']} style={styles.hero}>
            <Pressable
              style={styles.closeButton}
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
            >
              <Ionicons name="close" size={20} color={colors.textInverse} />
            </Pressable>

            {reason === 'requestSent' && (
              <View style={styles.successPill} accessibilityRole="alert">
                <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                <Text style={styles.successText}>{t('subscription.promo.requestSent')}</Text>
              </View>
            )}

            <Animated.View style={[styles.badge, badgeStyle]}>
              <LinearGradient colors={colors.gradients.primary} style={styles.badgeInner}>
                <Ionicons name="diamond" size={30} color={colors.onPrimary} />
              </LinearGradient>
            </Animated.View>

            <Text style={styles.title} accessibilityRole="header">
              {t(`subscription.promo.title.${reason}`)}
            </Text>
            <Text style={styles.subtitle}>{t(`subscription.promo.subtitle.${reason}`)}</Text>

            {promotion && (
              <LinearGradient colors={colors.gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.offerRibbon}>
                <Ionicons name="gift" size={15} color={colors.onPrimary} />
                <Text style={styles.offerRibbonText}>
                  {t('subscription.freeOffer.ribbon', { date: formatOfferDate(promotion.endsAt) })}
                </Text>
              </LinearGradient>
            )}
          </LinearGradient>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} bounces={false}>
            {BENEFITS.map((benefit) => (
              <View key={benefit.key} style={styles.benefitRow}>
                <View style={styles.benefitIcon}>
                  <Ionicons name={benefit.icon} size={18} color={colors.primaryDark} />
                </View>
                <Text style={styles.benefitText}>{t(`subscription.promo.benefits.${benefit.key}`)}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <GradientButton
              label={promotion ? t('subscription.freeOffer.modalCta') : t('subscription.promo.subscribeNow')}
              icon={promotion ? 'gift' : 'diamond'}
              onPress={onSubscribe}
            />
            <Pressable onPress={onClose} accessibilityRole="button" style={styles.laterButton} hitSlop={8}>
              <Text style={styles.laterText}>{t('subscription.promo.maybeLater')}</Text>
            </Pressable>
          </View>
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
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 10,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl2,
    paddingTop: spacing.xl2,
    paddingBottom: spacing.xl,
  },
  closeButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(254,196,22,0.15)',
    marginBottom: spacing.lg,
  },
  successText: {
    ...typography.bodyStrong,
    color: colors.primary,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 18,
    elevation: 8,
  },
  badgeInner: {
    flex: 1,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.h2,
    color: colors.textInverse,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  offerRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs2,
    borderRadius: radii.pill,
  },
  offerRibbonText: {
    ...typography.caption,
    fontWeight: '800',
    color: colors.onPrimary,
    flexShrink: 1,
  },
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  benefitIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    ...typography.body,
    color: colors.text,
    flexShrink: 1,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  laterButton: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  laterText: {
    ...typography.bodyStrong,
    color: colors.textMuted,
  },
});
