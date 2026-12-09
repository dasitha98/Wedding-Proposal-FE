import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { formatRelativeTime } from '../../../../shared/utils/formatRelativeTime';
import type { AppNotification, NotificationType } from '../../domain/entities/AppNotification';

type IconName = keyof typeof Ionicons.glyphMap;

const ICONS: Record<NotificationType, IconName> = {
  requestReceived: 'heart',
  requestAccepted: 'checkmark-circle',
  requestDeclined: 'close-circle',
  profileViewed: 'eye',
  paymentApproved: 'diamond',
  paymentRejected: 'alert-circle',
};

/** Shown on the muted (grey) background rather than gold. */
const MUTED: ReadonlySet<NotificationType> = new Set(['requestDeclined', 'paymentRejected']);

interface NotificationListItemProps {
  notification: AppNotification;
  /** The member's tier picks the acceptance wording (unpaid members are asked to subscribe). */
  isPaid: boolean;
  onPress: () => void;
}

export function NotificationListItem({ notification, isPaid, onPress }: NotificationListItemProps) {
  const { t } = useTranslation();
  const { type, isRead, createdAt } = notification;
  const bodyKey = type === 'requestAccepted' && !isPaid ? 'requestAcceptedUnpaid' : type;

  return (
    <Pressable
      style={[styles.row, !isRead && styles.rowUnread]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !isRead }}
    >
      <View style={[styles.icon, MUTED.has(type) && styles.iconMuted]}>
        <Ionicons
          name={ICONS[type]}
          size={20}
          color={type === 'paymentRejected' ? colors.danger : MUTED.has(type) ? colors.textMuted : colors.onPrimary}
        />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{t(`notifications.types.${type}.title`)}</Text>
        <Text style={styles.body}>{t(`notifications.types.${bodyKey}.body`)}</Text>
        <Text style={styles.time}>{formatRelativeTime(createdAt)}</Text>
      </View>
      {!isRead && <View style={styles.unreadDot} accessibilityLabel={t('notifications.unread')} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  rowUnread: {
    backgroundColor: 'rgba(254,196,22,0.10)',
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMuted: {
    backgroundColor: colors.surfaceMuted,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  body: {
    ...typography.body,
    color: colors.text,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: spacing.xs,
    backgroundColor: colors.danger,
  },
});
