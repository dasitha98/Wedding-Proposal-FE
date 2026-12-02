import { useCallback, useEffect, useRef } from 'react';
import { FlatList, type ListRenderItemInfo, StyleSheet, View } from 'react-native';

import { spacing } from '../../../../shared/theme';
import { instantScrollToTop } from '../../../../shared/utils/instantScrollToTop';
import type { Profile } from '../../domain/entities/Profile';
import { ProfileCard } from './ProfileCard';

const CARD_ASPECT_RATIO = 1.3;

interface DiscoverGridProps {
  profiles: Profile[];
  onPressProfile?: (profileId: string) => void;
  footer?: React.ReactElement;
  /** Changing this (e.g. the current pagination page) scrolls the list back to the top —
   * otherwise switching pages leaves you scrolled wherever the previous page's list was. */
  scrollResetKey?: unknown;
}

export function DiscoverGrid({ profiles, onPressProfile, footer, scrollResetKey }: DiscoverGridProps) {
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    instantScrollToTop(listRef.current);
  }, [scrollResetKey]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Profile>) => (
      <View style={[styles.cell, { aspectRatio: CARD_ASPECT_RATIO }]}>
        <ProfileCard profile={item} onPress={onPressProfile ? () => onPressProfile(item.id) : undefined} />
      </View>
    ),
    [onPressProfile]
  );

  return (
    <FlatList
      ref={listRef}
      data={profiles}
      keyExtractor={(profile) => profile.id}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      renderItem={renderItem}
      ListFooterComponent={footer}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  cell: {
    flex: 1,
  },
});
