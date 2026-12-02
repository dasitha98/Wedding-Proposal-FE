import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { countryFlagImageUrl } from '../../../../shared/utils/countryFlag';
import { maskPhoneNumber } from '../../../../shared/utils/maskPhoneNumber';
import { maritalStatusLabel } from '../../../profile/presentation/constants/profileLabels';
import type { Profile } from '../../domain/entities/Profile';

function locationLabel(profile: Profile): string {
  const locality = profile.city ?? profile.district;
  return locality ? `${locality}, ${profile.country}` : profile.country;
}

interface ProfileCardProps {
  profile: Profile;
  onPress?: () => void;
}

export const ProfileCard = memo(function ProfileCard({ profile, onPress }: ProfileCardProps) {
  const { t } = useTranslation();
  const flagUrl = countryFlagImageUrl(profile.country);

  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? t('discover.profileCard.openProfile', { name: profile.name }) : undefined}
    >
      {profile.photos.length > 0 ? (
        <Image source={{ uri: profile.photos[0] }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Ionicons name="person" size={56} color={colors.textMuted} />
        </View>
      )}

      {profile.isGold && (
        <View style={styles.goldRibbonWrapper} pointerEvents="none">
          <LinearGradient
            colors={colors.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.goldRibbon}
          >
            <MaterialCommunityIcons name="crown" size={14} color={colors.textInverse} />
            <Text style={styles.goldRibbonLabel}>{t('discover.profileCard.gold')}</Text>
          </LinearGradient>
        </View>
      )}

      {flagUrl && (
        <View style={styles.flagBadge} pointerEvents="none" accessibilityLabel={profile.country}>
          <Image source={{ uri: flagUrl }} style={styles.flagImage} resizeMode="cover" />
        </View>
      )}

      <LinearGradient colors={colors.gradients.card} style={styles.gradient} />

      <View style={styles.content}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {profile.name}, {profile.age}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="location-sharp" size={14} color={colors.textInverse} />
          <Text style={styles.detailText} numberOfLines={1}>
            {locationLabel(profile)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="heart" size={14} color={colors.textInverse} />
          <Text style={styles.detailText} numberOfLines={1}>
            {maritalStatusLabel(t, profile.maritalStatus)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="briefcase" size={14} color={colors.textInverse} />
          <Text style={styles.detailText} numberOfLines={1}>
            {profile.jobTitle}
          </Text>
        </View>

        {profile.phoneNumber && (
          <View style={styles.detailRow}>
            <Ionicons name="call" size={14} color={colors.textInverse} />
            <Text style={styles.detailText} numberOfLines={1}>
              {maskPhoneNumber(profile.phoneNumber)}
            </Text>
          </View>
        )}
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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  photo: {
    ...StyleSheet.absoluteFill,
  },
  photoPlaceholder: {
    backgroundColor: colors.photoPlaceholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldRibbonWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 100,
    height: 100,
    overflow: 'hidden',
    zIndex: 5,
  },
  goldRibbon: {
    position: 'absolute',
    top: 18,
    left: -34,
    width: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingVertical: spacing.xs,
    transform: [{ rotate: '-45deg' }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  goldRibbonLabel: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '800',
    color: colors.textInverse,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  flagBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    zIndex: 5,
    width: 26,
    height: 18,
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
  },
  content: {
    marginTop: 'auto',
    padding: spacing.xl,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...typography.h1,
    color: colors.textInverse,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  detailText: {
    ...typography.caption,
    color: colors.textInverse,
  },
});
