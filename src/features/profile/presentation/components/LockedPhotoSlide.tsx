import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { AccessState } from '../../domain/entities/ProfileAccess';

interface LockedPhotoSlideProps {
  width: number;
  height: number;
  state: AccessState;
  lockedCount: number;
  onUnlock: () => void;
}

/**
 * Gallery page standing in for a private photo the viewer may not see. The backend never
 * sends the photo itself, so there's nothing to blur — just the reason and, for a
 * subscription wall, the way through it.
 */
export function LockedPhotoSlide({ width, height, state, lockedCount, onUnlock }: LockedPhotoSlideProps) {
  const { t } = useTranslation();
  const needsSubscription = state === 'subscriptionRequired';

  return (
    <LinearGradient colors={['#2B2B2B', '#000000']} style={[styles.slide, { width, height }]}>
      <View style={styles.content}>
        <View style={styles.lockRing}>
          <Ionicons name="lock-closed" size={30} color={colors.primary} />
        </View>
        <Text style={styles.title}>{t('profileView.photos.lockedTitle', { count: lockedCount })}</Text>
        <Text style={styles.message}>
          {needsSubscription ? t('profileView.photos.lockedSubscribe') : t('profileView.photos.lockedConnect')}
        </Text>
        {needsSubscription && (
          <Pressable
            onPress={onUnlock}
            style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
            accessibilityRole="button"
            accessibilityLabel={t('subscription.locked.unlockCta')}
          >
            <LinearGradient colors={colors.gradients.primary} style={styles.ctaInner}>
              <Ionicons name="diamond" size={16} color={colors.onPrimary} />
              <Text style={styles.ctaText}>{t('subscription.locked.unlockCta')}</Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  slide: {
    alignItems: 'center',
  },
  content: {
    // Sits in the upper part of the slide, clear of the name/details overlay at the bottom.
    marginTop: '22%',
    alignItems: 'center',
    paddingHorizontal: spacing.xl2,
    gap: spacing.sm,
  },
  lockRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h2,
    color: colors.textInverse,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  cta: {
    marginTop: spacing.sm,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  ctaPressed: {
    opacity: 0.85,
  },
  ctaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.xl,
  },
  ctaText: {
    ...typography.bodyStrong,
    color: colors.onPrimary,
  },
});
