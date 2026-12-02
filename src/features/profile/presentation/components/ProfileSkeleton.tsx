import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../../../../shared/theme';

export function ProfileSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.photo} />
      <View style={styles.headerBlock}>
        <View style={[styles.line, styles.lineWide]} />
        <View style={[styles.line, styles.lineMedium]} />
      </View>
      {[1, 2, 3].map((key) => (
        <View key={key} style={styles.card}>
          <View style={[styles.line, styles.lineNarrow]} />
          <View style={styles.line} />
          <View style={styles.line} />
          <View style={[styles.line, styles.lineMedium]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  photo: {
    height: 420,
    backgroundColor: colors.surfaceMuted,
  },
  headerBlock: {
    padding: spacing.xl,
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  line: {
    height: 14,
    borderRadius: radii.sm,
    backgroundColor: colors.stripeAlt,
    width: '100%',
  },
  lineNarrow: {
    width: '40%',
    height: 16,
  },
  lineMedium: {
    width: '60%',
  },
  lineWide: {
    width: '70%',
    height: 22,
  },
});
