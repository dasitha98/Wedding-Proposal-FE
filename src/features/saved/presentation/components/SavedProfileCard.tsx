import { memo } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';

interface SavedProfileCardProps {
  profile: ProfileSummary;
  onPress: () => void;
  onRemove: () => void;
  isRemoving?: boolean;
}

export const SavedProfileCard = memo(function SavedProfileCard({
  profile,
  onPress,
  onRemove,
  isRemoving,
}: SavedProfileCardProps) {
  const { t } = useTranslation();

  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('discover.profileCard.openProfile', { name: profile.name })}
    >
      {profile.photo ? (
        <Image source={{ uri: profile.photo }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Ionicons name="person" size={48} color={colors.textMuted} />
        </View>
      )}

      {profile.isGold && (
        <View style={styles.goldBadge} pointerEvents="none">
          <MaterialCommunityIcons name="crown" size={12} color={colors.textInverse} />
        </View>
      )}

      <Pressable
        style={styles.removeButton}
        onPress={(event) => {
          event.stopPropagation();
          onRemove();
        }}
        disabled={isRemoving}
        accessibilityRole="button"
        accessibilityLabel={t('savedProfiles.remove')}
        hitSlop={6}
      >
        {isRemoving ? (
          <ActivityIndicator size="small" color={colors.textInverse} />
        ) : (
          <Ionicons name="heart" size={16} color={colors.danger} />
        )}
      </Pressable>

      <LinearGradient colors={colors.gradients.card} style={styles.gradient} />

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}, {profile.age}
        </Text>
        <View style={styles.detailRow}>
          <Ionicons name="location-sharp" size={12} color={colors.textInverse} />
          <Text style={styles.detailText} numberOfLines={1}>
            {profile.city}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  photo: {
    ...StyleSheet.absoluteFill,
  },
  photoPlaceholder: {
    backgroundColor: colors.photoPlaceholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '50%',
  },
  content: {
    marginTop: 'auto',
    padding: spacing.md2,
  },
  name: {
    ...typography.bodyStrong,
    color: colors.textInverse,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxs,
    gap: spacing.xxs,
  },
  detailText: {
    ...typography.caption,
    color: colors.textInverse,
  },
});
