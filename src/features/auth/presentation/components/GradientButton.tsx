import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../shared/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GradientButtonProps {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'outline';
}

export function GradientButton({
  label,
  onPress,
  isLoading = false,
  disabled = false,
  icon,
  variant = 'primary',
}: GradientButtonProps) {
  const scale = useSharedValue(1);
  const isDisabled = disabled || isLoading;
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = () => {
    if (!isDisabled) scale.value = withTiming(0.97, { duration: 100 });
  };
  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 150 });
  };

  if (variant === 'outline') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.outlineButton, isDisabled && styles.outlineButtonDisabled, animatedStyle]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primaryDark} />
        ) : (
          <>
            {icon && <Ionicons name={icon} size={18} color={colors.primaryDark} />}
            <Text style={styles.outlineLabel}>{label}</Text>
          </>
        )}
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={animatedStyle}
    >
      <LinearGradient
        colors={isDisabled ? [colors.surfaceMuted, colors.surfaceMuted] : colors.gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.button}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <>
            {icon && <Ionicons name={icon} size={18} color={isDisabled ? colors.textMuted : colors.onPrimary} />}
            <Text style={[styles.label, isDisabled && styles.labelDisabled]}>{label}</Text>
          </>
        )}
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.pill,
    paddingVertical: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.onPrimary,
  },
  labelDisabled: {
    color: colors.textMuted,
  },
  outlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.pill,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
  },
  outlineButtonDisabled: {
    opacity: 0.5,
  },
  outlineLabel: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
  },
});
