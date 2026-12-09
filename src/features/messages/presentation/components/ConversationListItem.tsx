import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Avatar } from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { formatRelativeTime } from '../../../../shared/utils/formatRelativeTime';
import type { ConversationSummary } from '../../domain/entities/ConversationSummary';

interface ConversationListItemProps {
  conversation: ConversationSummary;
  onPress: () => void;
}

export function ConversationListItem({ conversation, onPress }: ConversationListItemProps) {
  const { t } = useTranslation();
  const { profile, lastMessageText, lastMessageAt, isLastMessageMine, isLastMessageRead, unreadCount, isLocked } = conversation;
  const hasUnread = unreadCount > 0;

  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={profile.name}>
      <View>
        <Avatar uri={profile.photo} size={56} />
        {profile.isOnline && <View style={styles.onlineDot} accessibilityLabel="Online" />}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}
        </Text>
        <View style={styles.previewRow}>
          {isLocked && <Ionicons name="lock-closed" size={13} color={colors.primaryDark} />}
          {isLastMessageMine && !isLocked && (
            <Ionicons
              name={isLastMessageRead ? 'checkmark-done' : 'checkmark'}
              size={15}
              color={isLastMessageRead ? colors.primaryDark : colors.textMuted}
              accessibilityLabel={isLastMessageRead ? 'Read' : 'Sent'}
            />
          )}
          <Text style={[styles.preview, hasUnread && styles.previewUnread]} numberOfLines={1}>
            {isLocked
              ? t('messagesList.lockedPreview')
              : isLastMessageMine
                ? `${t('messagesList.youPrefix')}${lastMessageText}`
                : lastMessageText}
          </Text>
        </View>
      </View>

      <View style={styles.meta}>
        {lastMessageAt && <Text style={styles.time}>{formatRelativeTime(lastMessageAt)}</Text>}
        {hasUnread && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadLabel}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    gap: spacing.xxs,
  },
  name: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  onlineDot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  preview: {
    flexShrink: 1,
    ...typography.body,
    color: colors.textMuted,
  },
  previewUnread: {
    color: colors.text,
    fontWeight: '600',
  },
  meta: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: spacing.xxs,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadLabel: {
    ...typography.caption,
    fontSize: 11,
    lineHeight: 13,
    color: colors.onPrimary,
    fontWeight: '700',
  },
});
