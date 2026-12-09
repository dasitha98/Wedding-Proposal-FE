import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation, type CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MainTabParamList } from '../../../../app/navigation/MainTabNavigator';
import type { RootStackParamList } from '../../../../app/navigation/types';
import { useAuthGate } from '../../../auth';
import { useProfileGate } from '../../../profile';
import { EmptyState, PaginationBar } from '../../../../shared/components';
import { colors, spacing } from '../../../../shared/theme';
import { DEFAULT_FILTERS } from '../../domain/entities/DiscoverFilters';
import { ClearFiltersButton } from '../components/ClearFiltersButton';
import { DiscoverGrid } from '../components/DiscoverGrid';
import { FilterBar } from '../components/FilterBar';
import { NotificationBell } from '../../../notifications';
import { FilterModal } from '../components/FilterModal';
import { useDiscoverFilters } from '../hooks/useDiscoverFilters';
import { useDiscoverPagination } from '../hooks/useDiscoverPagination';
import { useDiscoverProfiles } from '../hooks/useDiscoverProfiles';
import { getActiveFilterCount } from '../utils/getActiveFilterCount';

type DiscoverNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Discover'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function DiscoverScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<DiscoverNavigationProp>();
  const { requireAuth } = useAuthGate();
  const { requireProfile } = useProfileGate();
  const { filters, setFilters } = useDiscoverFilters();
  const { page, setPage } = useDiscoverPagination(filters);
  const { profiles, totalPages, isLoading, isError, refetch } = useDiscoverProfiles(filters, page);
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);

  const isEmpty = !isLoading && !isError && profiles.length === 0;
  const activeFilterCount = getActiveFilterCount(filters);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <FilterBar
        activeFilterCount={activeFilterCount}
        onOpenFilters={() => requireAuth(() => requireProfile(() => setFilterModalVisible(true)))}
        onOpenAccount={() => requireAuth(() => requireProfile(() => navigation.navigate('Account')))}
        leadingAction={<NotificationBell />}
      />

      <View style={styles.contentArea}>
        {isLoading && (
          <View style={styles.centeredState}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}

        {!isLoading && isError && (
          <EmptyState
            icon="alert-circle"
            title={t('discover.emptyState.errorTitle')}
            subtitle={t('discover.emptyState.errorSubtitle')}
            actionLabel={t('discover.emptyState.tryAgain')}
            onAction={refetch}
          />
        )}

        {!isLoading && !isError && isEmpty && (
          <EmptyState
            icon="sparkles"
            title={t('discover.emptyState.noMatchesTitle')}
            subtitle={t('discover.emptyState.noMatchesSubtitle')}
            actionLabel={t('discover.emptyState.adjustFilters')}
            onAction={() => requireAuth(() => requireProfile(() => setFilterModalVisible(true)))}
          />
        )}

        {!isLoading && !isError && !isEmpty && (
          <View style={styles.gridArea}>
            <DiscoverGrid
              profiles={profiles}
              scrollResetKey={page}
              onPressProfile={(profileId) =>
                navigation.navigate('Profile', {
                  profileId,
                  profileIds: profiles.map((profile) => profile.id),
                })
              }
              footer={<PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />}
            />
          </View>
        )}

        {activeFilterCount > 0 && (
          <ClearFiltersButton onPress={() => setFilters(DEFAULT_FILTERS)} />
        )}
      </View>

      <FilterModal
        visible={isFilterModalVisible}
        filters={filters}
        onApply={setFilters}
        onClose={() => setFilterModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentArea: {
    flex: 1,
    position: 'relative',
  },
  gridArea: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
});
