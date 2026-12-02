import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radii, spacing, typography } from '../../../../shared/theme';

interface ProfileCompletionButtonProps {
  label: string;
  /** Fraction of required fields completed, 0-1. Always reflected live in the fill + percentage, regardless of `disabled`. */
  progress: number;
  /** Caller decides pressability — e.g. enabled while there are unsaved edits to save, even below 100%. */
  disabled: boolean;
  onPress: () => void;
  isLoading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

export function ProfileCompletionButton({
  label,
  progress,
  disabled,
  onPress,
  isLoading = false,
  icon,
}: ProfileCompletionButtonProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${clamped * 100}%` }]}>
        <LinearGradient
          colors={colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View style={styles.content} pointerEvents="none">
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <>
            {!disabled && icon && <Ionicons name={icon} size={18} color={colors.onPrimary} />}
            <Text style={[styles.label, disabled && styles.labelIncomplete]}>
              {disabled ? `${label} · ${Math.round(clamped * 100)}%` : label}
            </Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.onPrimary,
  },
  labelIncomplete: {
    color: colors.textMuted,
  },
});
