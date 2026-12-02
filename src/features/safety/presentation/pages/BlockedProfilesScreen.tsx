import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, EmptyState } from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { useGetBlockedQuery, type BlockedProfile } from '../../data/api/safetyApi';
import { BlockDialog } from '../components/BlockDialog';

export function BlockedProfilesScreen() {
  const { data, isLoading, isError, refetch } = useGetBlockedQuery();
  const [unblocking, setUnblocking] = useState<BlockedProfile | null>(null);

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
        title="Couldn’t load blocked profiles"
        subtitle="Please check your connection."
        actionLabel="Try again"
        onAction={refetch}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {data && data.length > 0 ? (
        <FlatList
          data={data}
          keyExtractor={(item) => item.profile.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Avatar uri={item.profile.photo} size={48} />
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.profile.name}
                </Text>
                <Text style={styles.meta}>Blocked {new Date(item.blockedAt).toLocaleDateString()}</Text>
              </View>
              <Pressable
                onPress={() => setUnblocking(item)}
                style={styles.unblock}
                accessibilityRole="button"
                accessibilityLabel={`Unblock ${item.profile.name}`}
              >
                <Text style={styles.unblockLabel}>Unblock</Text>
              </Pressable>
            </View>
          )}
        />
      ) : (
        <EmptyState icon="shield-checkmark-outline" title="No blocked profiles" subtitle="Profiles you block will appear here." />
      )}

      <BlockDialog
        visible={!!unblocking}
        profileId={unblocking?.profile.id ?? ''}
        profileName={unblocking?.profile.name ?? ''}
        isBlocked
        onClose={() => setUnblocking(null)}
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
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  unblock: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unblockLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
});
