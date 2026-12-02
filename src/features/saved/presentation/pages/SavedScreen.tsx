import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, type ListRenderItemInfo, RefreshControl, StyleSheet, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MainTabParamList } from '../../../../app/navigation/MainTabNavigator';
import type { RootStackParamList } from '../../../../app/navigation/types';
import { EmptyState } from '../../../../shared/components';
import { colors, spacing } from '../../../../shared/theme';
import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';
import { useFavourites } from '../hooks/useFavourites';
import { useRemoveFavourite } from '../hooks/useRemoveFavourite';
import { SavedProfileCard } from '../components/SavedProfileCard';

const CARD_ASPECT_RATIO = 1.3;

type SavedNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Saved'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function SavedScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<SavedNavigationProp>();
  const { profiles, isLoading, isError, isFetching, refetch } = useFavourites();
  const removeFavourite = useRemoveFavourite();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = (profileId: string) => {
    setRemovingId(profileId);
    removeFavourite.mutate(profileId);
  };

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ProfileSummary>) => (
      <View style={[styles.cell, { aspectRatio: CARD_ASPECT_RATIO }]}>
        <SavedProfileCard
          profile={item}
          onPress={() => navigation.navigate('Profile', { profileId: item.id })}
          onRemove={() => handleRemove(item.id)}
          isRemoving={removingId === item.id && removeFavourite.isPending}
        />
      </View>
    ),
    [navigation, removingId, removeFavourite.isPending]
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {isLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : isError ? (
        <EmptyState
          icon="alert-circle"
          title={t('discover.emptyState.errorTitle')}
          subtitle={t('discover.emptyState.errorSubtitle')}
          actionLabel={t('discover.emptyState.tryAgain')}
          onAction={refetch}
        />
      ) : profiles.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title={t('savedProfiles.emptyTitle')}
          subtitle={t('savedProfiles.emptySubtitle')}
          actionLabel={t('savedProfiles.browseDiscover')}
          onAction={() => navigation.navigate('Discover')}
        />
      ) : (
        <FlatList
          data={profiles}
          keyExtractor={(profile) => profile.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.primary} />}
          renderItem={renderItem}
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
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    gap: spacing.md,
  },
  cell: {
    flex: 1,
  },
});
