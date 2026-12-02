import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Avatar, Badge, IconButton } from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { ConnectionRequest } from '../../domain/entities/ConnectionRequest';

interface RequestListItemProps {
  request: ConnectionRequest;
  variant: 'sent' | 'received';
  onPress: () => void;
  onAccept?: () => void;
  onDecline?: () => void;
  onCancel?: () => void;
  isBusy?: boolean;
}

export function RequestListItem({
  request,
  variant,
  onPress,
  onAccept,
  onDecline,
  onCancel,
  isBusy,
}: RequestListItemProps) {
  const { t } = useTranslation();
  const { profile, status } = request;
  const showReceivedActions = variant === 'received' && status === 'pending';
  const showCancelAction = variant === 'sent' && status === 'sent';

  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={profile.name}>
      <Avatar uri={profile.photo} size={56} />

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}, {profile.age}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {profile.city} · {profile.lastActiveLabel}
        </Text>
        <Badge
          tone={status === 'accepted' ? 'success' : status === 'declined' || status === 'blocked' ? 'danger' : 'neutral'}
          label={t(`requests.status.${status}`)}
        />
      </View>

      {isBusy ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : showReceivedActions ? (
        <View style={styles.actions}>
          <IconButton
            name="close"
            size={38}
            iconColor={colors.danger}
            backgroundColor={colors.surfaceMuted}
            accessibilityLabel={t('requests.decline')}
            onPress={(event) => {
              event.stopPropagation();
              onDecline?.();
            }}
          />
          <IconButton
            name="checkmark"
            size={38}
            iconColor={colors.onPrimary}
            backgroundColor={colors.primary}
            accessibilityLabel={t('requests.accept')}
            onPress={(event) => {
              event.stopPropagation();
              onAccept?.();
            }}
          />
        </View>
      ) : showCancelAction ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onCancel?.();
          }}
          accessibilityRole="button"
          accessibilityLabel={t('requests.cancel')}>
          <Text style={styles.cancelLabel}>{t('requests.cancel')}</Text>
        </Pressable>
      ) : null}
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
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cancelLabel: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '700',
  },
});
