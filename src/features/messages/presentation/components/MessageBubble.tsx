import { StyleSheet, Text, View } from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { Message } from '../../domain/entities/Message';

interface MessageBubbleProps {
  message: Message;
}

function formatTime(sentAt: string): string {
  return new Date(sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isMine = message.sender === 'me';

  return (
    <Animated.View
      entering={FadeInUp.duration(220).springify().damping(16)}
      style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}
    >
      {isMine ? (
        <LinearGradient
          colors={colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, styles.bubbleMine]}
        >
          <Text style={styles.textMine}>{message.text}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.bubble, styles.bubbleTheirs]}>
          <Text style={styles.textTheirs}>{message.text}</Text>
        </View>
      )}
      <Text style={[styles.time, isMine ? styles.timeMine : styles.timeTheirs]}>
        {formatTime(message.sentAt)}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    maxWidth: '78%',
    marginVertical: spacing.xs,
  },
  rowMine: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  rowTheirs: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
  },
  bubbleMine: {
    borderBottomRightRadius: radii.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  bubbleTheirs: {
    backgroundColor: colors.surfaceMuted,
    borderBottomLeftRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textMine: {
    ...typography.body,
    color: colors.onPrimary,
  },
  textTheirs: {
    ...typography.body,
    color: colors.text,
  },
  time: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: spacing.xxs,
    marginHorizontal: spacing.xs,
  },
  timeMine: {
    textAlign: 'right',
  },
  timeTheirs: {
    textAlign: 'left',
  },
});
