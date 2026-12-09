import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { IconButton } from '../../../../shared/components';
import { colors, spacing, typography } from '../../../../shared/theme';

interface FilterBarProps {
  activeFilterCount: number;
  onOpenFilters: () => void;
  onOpenAccount: () => void;
  /** Extra action shown first (e.g. a notification bell). */
  leadingAction?: ReactNode;
}

export function FilterBar({ activeFilterCount, onOpenFilters, onOpenAccount, leadingAction }: FilterBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Ionicons name="flame" size={26} color={colors.primary} />
        <Text style={styles.title}>Mangala Sihina</Text>
      </View>

      <View style={styles.actions}>
        {leadingAction}
        <IconButton
          name="person-circle-outline"
          accessibilityLabel="Account"
          onPress={onOpenAccount}
          size={44}
          iconColor={colors.primary}
        />

        <View>
          <IconButton
            name="options"
            accessibilityLabel="Open filters"
            onPress={onOpenFilters}
            size={44}
            iconColor={colors.primary}
          />
          {activeFilterCount > 0 && (
            <Animated.View
              key={activeFilterCount}
              entering={ZoomIn.duration(200)}
              exiting={ZoomOut.duration(150)}
              style={styles.badge}
            >
              <Text style={styles.badgeText}>{activeFilterCount}</Text>
            </Animated.View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.caption,
    fontSize: 11,
    lineHeight: 13,
    color: colors.textInverse,
  },
});
