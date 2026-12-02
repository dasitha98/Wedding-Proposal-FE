import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing, typography } from '../../../../shared/theme';

interface BlockedNoticeProps {
  name: string;
  onUnblock: () => void;
}

/** Takes the place of the action bar on a profile the viewer has blocked. */
export function BlockedNotice({ name, onUnblock }: BlockedNoticeProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: spacing.md + insets.bottom }]}>
      <Ionicons name="ban-outline" size={20} color={colors.danger} />
      <Text style={styles.text}>You blocked {name}.</Text>
      <Pressable onPress={onUnblock} style={styles.button} accessibilityRole="button" accessibilityLabel={`Unblock ${name}`}>
        <Text style={styles.buttonLabel}>Unblock</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  text: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
});
