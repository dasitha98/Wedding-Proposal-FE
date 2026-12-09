import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { useAppSelector } from '../../../../app/store/hooks';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { useGetUnreadCountQuery } from '../../data/api/notificationsApi';

// No push transport yet, so the badge is kept current with a light poll.
const POLLING_INTERVAL_MS = 30_000;

/** Bell with an unread badge that opens the notification feed. Renders nothing for guests. */
export function NotificationBell() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const isSignedIn = useAppSelector((state) => state.auth.status === 'signedIn');
  const { data: unreadCount = 0 } = useGetUnreadCountQuery(undefined, {
    skip: !isSignedIn,
    pollingInterval: POLLING_INTERVAL_MS,
    refetchOnFocus: true,
  });

  if (!isSignedIn) return null;

  const label =
    unreadCount > 0 ? t('notifications.bellWithCount', { count: unreadCount }) : t('notifications.bell');

  return (
    <Pressable
      onPress={() => navigation.navigate('Notifications')}
      hitSlop={8}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={unreadCount > 0 ? 'notifications' : 'notifications-outline'} size={24} color={colors.primaryDark} />
      {unreadCount > 0 && (
        <View style={styles.badge} pointerEvents="none">
          <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.caption,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
