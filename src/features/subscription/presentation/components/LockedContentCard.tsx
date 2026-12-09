import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import type { AccessState } from '../../../profile/domain/entities/ProfileAccess';
import { colors, radii, spacing, typography } from '../../../../shared/theme';

export type LockedSubject = 'details' | 'photos' | 'contact' | 'messaging';

interface LockedContentCardProps {
  /** Why it's locked — never 'unlocked' (render the content instead). */
  state: Exclude<AccessState, 'unlocked'>;
  subject: LockedSubject;
  onSubscribe: () => void;
}

/**
 * Placeholder for profile content the viewer can't see. A subscription wall gets the
 * eye-catching gold treatment with a call-to-action; the other reasons are informational.
 */
export function LockedContentCard({ state, subject, onSubscribe }: LockedContentCardProps) {
  const { t } = useTranslation();

  if (state !== 'subscriptionRequired') {
    return (
      <View style={styles.infoCard} accessibilityRole="text">
        <Ionicons name={state === 'notShared' ? 'eye-off-outline' : 'time-outline'} size={18} color={colors.textMuted} />
        <Text style={styles.infoText}>{t(`subscription.locked.${state}.${subject}`)}</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={colors.gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.border}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.lockBadge}>
            <Ionicons name="lock-closed" size={18} color={colors.onPrimary} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>{t(`subscription.locked.subscriptionRequired.${subject}.title`)}</Text>
            <Text style={styles.message}>{t(`subscription.locked.subscriptionRequired.${subject}.message`)}</Text>
          </View>
        </View>
        <Pressable
          onPress={onSubscribe}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          accessibilityRole="button"
          accessibilityLabel={t('subscription.locked.unlockCta')}
        >
          <Ionicons name="diamond" size={16} color={colors.primary} />
          <Text style={styles.ctaText}>{t('subscription.locked.unlockCta')}</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  border: {
    borderRadius: radii.lg,
    padding: 2,
  },
  card: {
    borderRadius: radii.lg - 2,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  lockBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  message: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  ctaPressed: {
    opacity: 0.85,
  },
  ctaText: {
    ...typography.bodyStrong,
    color: colors.primary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  infoText: {
    ...typography.body,
    color: colors.textMuted,
    flexShrink: 1,
  },
});
