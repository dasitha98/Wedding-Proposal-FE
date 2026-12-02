import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radii, spacing, typography } from '../theme';

export interface ActionSheetItem {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  danger?: boolean;
  onPress: () => void;
}

interface ActionSheetProps {
  visible: boolean;
  items: ActionSheetItem[];
  onClose: () => void;
}

/** Bottom sheet of actions. Closes itself before running the chosen action. */
export function ActionSheet({ visible, items, onClose }: ActionSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close menu">
        <View style={styles.sheet}>
          {items.map((item) => (
            <Pressable
              key={item.key}
              style={styles.item}
              accessibilityRole="button"
              onPress={() => {
                onClose();
                item.onPress();
              }}
            >
              <Ionicons name={item.icon} size={20} color={item.danger ? colors.danger : colors.text} />
              <Text style={[styles.label, item.danger && styles.labelDanger]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
  },
  label: {
    ...typography.body,
    color: colors.text,
  },
  labelDanger: {
    color: colors.danger,
  },
});
