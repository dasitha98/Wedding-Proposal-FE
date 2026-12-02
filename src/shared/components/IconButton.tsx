import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme';

interface IconButtonProps {
  name: ComponentProps<typeof Ionicons>['name'];
  onPress?: (event: GestureResponderEvent) => void;
  size?: number;
  iconColor?: string;
  backgroundColor?: string;
  accessibilityLabel: string;
}

export function IconButton({
  name,
  onPress,
  size = 48,
  iconColor = colors.text,
  backgroundColor = colors.surface,
  accessibilityLabel,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
      ]}
    >
      <Ionicons name={name} size={size * 0.45} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
});
