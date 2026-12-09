import { useLayoutEffect } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { EmptyState } from '../../../../shared/components';
import { colors, spacing, typography } from '../../../../shared/theme';
import { useSubscriptionPrompt } from '../../../subscription';
import {
  useGetNotificationsQuery,
  useMarkAllReadMutation,
  useMarkReadMutation,
} from '../../data/api/notificationsApi';
import type { AppNotification } from '../../domain/entities/AppNotification';
import { NotificationListItem } from '../components/NotificationListItem';

export function NotificationsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPaid, openCheckout } = useSubscriptionPrompt();
  const { data, isLoading, isError, isFetching, refetch } = useGetNotificationsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [markRead] = useMarkReadMutation();
  const [markAllRead, { isLoading: isMarkingAll }] = useMarkAllReadMutation();
  const unreadCount = data?.unreadCount ?? 0;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        unreadCount > 0 ? (
          <Pressable
            onPress={() =>
              markAllRead()
                .unwrap()
                .catch(() => Alert.alert(t('notifications.title'), t('common.genericError')))
            }
            disabled={isMarkingAll}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.markAll}>{t('notifications.markAllRead')}</Text>
          </Pressable>
        ) : null,
    });
  }, [navigation, unreadCount, isMarkingAll, markAllRead, t]);

  const open = (notification: AppNotification) => {
    // Reading is best-effort: opening the profile shouldn't wait on, or fail with, it.
    if (!notification.isRead) void markRead(notification.id);
    if (notification.type === 'paymentApproved' || notification.type === 'paymentRejected') {
      // Checkout shows the active membership, or why the payment was rejected.
      openCheckout();
    } else if (notification.relatedProfileId) {
      navigation.navigate('Profile', { profileId: notification.relatedProfileId });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon="alert-circle"
        title={t('notifications.errorTitle')}
        subtitle={t('common.genericError')}
        actionLabel={t('notifications.tryAgain')}
        onAction={refetch}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <FlatList
        data={data?.items ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title={t('notifications.emptyTitle')}
            subtitle={t('notifications.emptySubtitle')}
          />
        }
        renderItem={({ item }) => (
          <NotificationListItem notification={item} isPaid={isPaid} onPress={() => open(item)} />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: spacing.lg,
    flexGrow: 1,
  },
  separator: {
    height: spacing.sm,
  },
  markAll: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
  },
});
