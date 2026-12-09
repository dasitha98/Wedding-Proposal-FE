import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { EmptyState } from '../../../../shared/components';
import { colors, radii, spacing } from '../../../../shared/theme';
import { useConversations } from '../hooks/useConversations';
import { ConversationListItem } from '../components/ConversationListItem';
import { useSubscriptionPrompt } from '../../../subscription';

function SkeletonRow() {
  return <View style={styles.skeletonRow} />;
}

export function MessagesScreen() {
  const { t } = useTranslation();
  const { promptSubscription } = useSubscriptionPrompt();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { conversations, isLoading, isError, isFetching, refetch } = useConversations();

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {isLoading ? (
        <View style={styles.list}>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </View>
      ) : isError ? (
        <EmptyState
          icon="alert-circle"
          title={t('discover.emptyState.errorTitle')}
          subtitle={t('discover.emptyState.errorSubtitle')}
          actionLabel={t('discover.emptyState.tryAgain')}
          onAction={refetch}
        />
      ) : conversations.length === 0 ? (
        <EmptyState
          icon="chatbubble-ellipses"
          title={t('messagesList.emptyTitle')}
          subtitle={t('messagesList.emptySubtitle')}
        />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(conversation) => conversation.profileId}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.primary} />}
          renderItem={({ item }) => (
            <ConversationListItem
              conversation={item}
              onPress={() =>
                item.isLocked
                  ? promptSubscription('messaging')
                  : navigation.navigate('Chat', {
                  profileId: item.profileId,
                  profileName: item.profile.name,
                  profilePhoto: item.profile.photo ?? undefined,
                })
              }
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
