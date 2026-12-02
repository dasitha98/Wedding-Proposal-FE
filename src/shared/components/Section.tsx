import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';

interface SectionProps extends PropsWithChildren {
  title: string;
  /** Flags the title in red, e.g. to call out a section with required fields still missing. */
  isIncomplete?: boolean;
}

export function Section({ title, isIncomplete = false, children }: SectionProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.title, isIncomplete && styles.titleIncomplete]}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.bodyStrong,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  titleIncomplete: {
    color: colors.danger,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
});
