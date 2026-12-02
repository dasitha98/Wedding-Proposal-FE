import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radii, spacing, typography } from '../theme';

interface LockedNoticeProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function LockedNotice({ message, actionLabel, onAction }: LockedNoticeProps) {
  return (
    <View style={styles.container}>
      <Ionicons name="lock-closed" size={16} color={colors.textMuted} />
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} accessibilityRole="button">
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
    flexShrink: 1,
  },
  action: {
    ...typography.bodyStrong,
    color: colors.primary,
  },
});
