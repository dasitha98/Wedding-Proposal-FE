import { Pressable, StyleSheet, Text } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../shared/theme';

interface ClearFiltersButtonProps {
  onPress: () => void;
}

export function ClearFiltersButton({ onPress }: ClearFiltersButtonProps) {
  const { t } = useTranslation();
  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(150)}
      style={styles.container}
      pointerEvents="box-none"
    >
      <Pressable onPress={onPress} accessibilityRole="button">
        <BlurView intensity={45} tint="light" style={styles.pill}>
          <Ionicons name="close-circle" size={16} color={colors.star} />
          <Text style={styles.label}>{t('discover.clearFilters')}</Text>
        </BlurView>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    position: 'absolute',
    top: spacing.md,
    left: 0,
    right: 0,
    zIndex: 10,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.star,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    overflow: 'hidden',
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.star,
  },
});
