import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { EmptyState } from '../../../../shared/components';
import { colors, radii, spacing } from '../../../../shared/theme';
import type { ConnectionRequest } from '../../domain/entities/ConnectionRequest';
import { useAcceptRequest } from '../hooks/useAcceptRequest';
import { useCancelSentRequest } from '../hooks/useCancelSentRequest';
import { useDeclineRequest } from '../hooks/useDeclineRequest';
import { useReceivedRequests } from '../hooks/useReceivedRequests';
import { useSentRequests } from '../hooks/useSentRequests';
import { RequestListItem } from '../components/RequestListItem';
import { useSubscriptionPrompt } from '../../../subscription';
import { SegmentedTabs } from '../components/SegmentedTabs';

type Tab = 'sent' | 'received';

function SkeletonRow() {
  return <View style={styles.skeletonRow} />;
}

export function RequestsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [tab, setTab] = useState<Tab>('received');
  const { isPaid, promptSubscription } = useSubscriptionPrompt();

  const sent = useSentRequests();
  const received = useReceivedRequests();
  const acceptRequest = useAcceptRequest();
  const declineRequest = useDeclineRequest();
  const cancelRequest = useCancelSentRequest();

  const [busyId, setBusyId] = useState<string | null>(null);

  const active = tab === 'sent' ? sent : received;
  const pendingReceivedCount = useMemo(
    () => received.requests.filter((request) => request.status === 'pending').length,
    [received.requests]
  );

  const openProfile = (profileId: string) => navigation.navigate('Profile', { profileId });

  const handleAccept = (request: ConnectionRequest) => {
    setBusyId(request.id);
    acceptRequest.mutate(request.id);
  };
  const handleDecline = (request: ConnectionRequest) => {
    setBusyId(request.id);
    declineRequest.mutate(request.id);
  };
  const handleCancel = (request: ConnectionRequest) => {
    setBusyId(request.id);
    cancelRequest.mutate(request.profile.id);
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.tabsWrapper}>
        <SegmentedTabs<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'received', label: t('requests.tabsReceived'), badgeCount: pendingReceivedCount },
            { value: 'sent', label: t('requests.tabsSent') },
          ]}
        />
      </View>

      {active.isLoading ? (
        <View style={styles.list}>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </View>
      ) : active.isError ? (
        <EmptyState
          icon="alert-circle"
          title={t('requests.errorTitle')}
          subtitle={t('requests.errorSubtitle')}
          actionLabel={t('discover.emptyState.tryAgain')}
          onAction={active.refetch}
        />
      ) : active.requests.length === 0 ? (
        <EmptyState
          icon={tab === 'sent' ? 'paper-plane' : 'mail-open'}
          title={tab === 'sent' ? t('requests.emptySentTitle') : t('requests.emptyReceivedTitle')}
          subtitle={tab === 'sent' ? t('requests.emptySentSubtitle') : t('requests.emptyReceivedSubtitle')}
        />
      ) : (
        <FlatList
          data={active.requests}
          keyExtractor={(request) => request.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={active.isFetching} onRefresh={active.refetch} tintColor={colors.primary} />
          }
          renderItem={({ item }) => (
            <RequestListItem
              request={item}
              variant={tab}
              isBusy={busyId === item.id && (acceptRequest.isPending || declineRequest.isPending || cancelRequest.isPending)}
              onPress={() => openProfile(item.profile.id)}
              onAccept={() => handleAccept(item)}
              onDecline={() => handleDecline(item)}
              onCancel={() => handleCancel(item)}
              onSubscribe={isPaid ? undefined : () => promptSubscription('lockedContent')}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabsWrapper: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  skeletonRow: {
    height: 76,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
});
