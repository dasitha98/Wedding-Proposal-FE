import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radii, spacing, typography } from '../theme';

interface BadgeProps {
  label: string;
  tone?: 'success' | 'neutral' | 'danger';
}

const ICON_BY_TONE = {
  success: 'checkmark-circle',
  neutral: 'checkmark-circle',
  danger: 'close-circle',
} as const;

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.badge, tone === 'success' && styles.badgeSuccess, tone === 'danger' && styles.badgeDanger]}>
      <Ionicons
        name={ICON_BY_TONE[tone]}
        size={14}
        color={tone === 'success' ? colors.success : tone === 'danger' ? colors.danger : colors.primary}
      />
      <Text
        style={[styles.label, tone === 'success' && styles.labelSuccess, tone === 'danger' && styles.labelDanger]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignSelf: 'flex-start',
  },
  badgeSuccess: {
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
  },
  badgeDanger: {
    backgroundColor: 'rgba(211, 47, 47, 0.1)',
  },
  label: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  labelSuccess: {
    color: colors.success,
  },
  labelDanger: {
    color: colors.danger,
  },
});
