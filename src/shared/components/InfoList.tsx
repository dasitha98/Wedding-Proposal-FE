import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography } from '../theme';

export interface InfoListItem {
  label: string;
  value: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
}

interface InfoListProps {
  items: InfoListItem[];
}

export function InfoList({ items }: InfoListProps) {
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View key={item.label} style={styles.cell}>
          {item.icon && (
            <Ionicons name={item.icon} size={20} color={colors.primary} style={styles.icon} />
          )}
          <View style={styles.textColumn}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.value} numberOfLines={2}>
              {item.value}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.sm,
    marginBottom: spacing.lg,
  },
  icon: {
    marginRight: spacing.sm,
  },
  textColumn: {
    flexShrink: 1,
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
  },
  value: {
    ...typography.bodyStrong,
    fontSize: 16,
    color: colors.text,
    marginTop: 2,
  },
});
