import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, radii, spacing } from '../../../../shared/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ChatComposerProps {
  onSend: (text: string) => void;
  isSending: boolean;
}

export function ChatComposer({ onSend, isSending }: ChatComposerProps) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const scale = useSharedValue(1);
  const canSend = text.trim().length > 0 && !isSending;

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handleSend = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.md }]}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Type a message..."
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        multiline
      />

      <AnimatedPressable
        onPress={handleSend}
        onPressIn={() => {
          if (canSend) scale.value = withTiming(0.9, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 150 });
        }}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send message"
        style={animatedStyle}
      >
        <LinearGradient
          colors={canSend ? colors.gradients.primary : [colors.surfaceMuted, colors.surfaceMuted]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.sendButton}
        >
          <Ionicons name="send" size={18} color={canSend ? colors.onPrimary : colors.textMuted} />
        </LinearGradient>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm2,
    color: colors.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
