import { StyleSheet, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../shared/theme';

const LEVEL_KEYS = [
  { key: 'tooWeak', color: colors.danger },
  { key: 'weak', color: colors.danger },
  { key: 'fair', color: colors.secondary },
  { key: 'good', color: colors.primary },
  { key: 'strong', color: colors.success },
] as const;

function scorePassword(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { t } = useTranslation();
  if (!password) return null;

  const score = scorePassword(password);
  const level = LEVEL_KEYS[score];

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        {[0, 1, 2, 3].map((segment) => (
          <View
            key={segment}
            style={[
              styles.segment,
              segment < score && { backgroundColor: level.color },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.label, { color: level.color }]}>{t(`auth.passwordStrength.${level.key}`)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
  },
  track: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
  },
});
