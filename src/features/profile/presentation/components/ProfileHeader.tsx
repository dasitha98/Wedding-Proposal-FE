import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { ManagedBy } from '../../domain/entities/ProfileEnums';
import type { ProfilePhoto } from '../../domain/entities/Profile';
import type { AccessState } from '../../domain/entities/ProfileAccess';
import { LockedPhotoSlide } from './LockedPhotoSlide';
import { ProfileHeaderInfo } from './ProfileHeaderInfo';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GALLERY_HEIGHT = 460;

interface ProfileHeaderProps {
  photos: ProfilePhoto[];
  /** Private photos withheld from the viewer, shown as locked slides after the visible ones. */
  lockedPhotoCount: number;
  lockedPhotosState: AccessState;
  onUnlockPhotos: () => void;
  name: string;
  age: number;
  heightLabel: string;
  occupation: string;
  city: string;
  lastActiveLabel: string;
  managedBy: ManagedBy | null;
  isIdentityVerified: boolean;
  isFavourite: boolean;
  isFavouriting?: boolean;
  onToggleFavourite: () => void;
  onBack: () => void;
  onOpenMenu: () => void;
  canShowNavigation: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export function ProfileHeader({
  photos,
  lockedPhotoCount,
  lockedPhotosState,
  onUnlockPhotos,
  name,
  age,
  heightLabel,
  occupation,
  city,
  lastActiveLabel,
  managedBy,
  isIdentityVerified,
  isFavourite,
  isFavouriting = false,
  onToggleFavourite,
  onBack,
  onOpenMenu,
  canShowNavigation,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
}: ProfileHeaderProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  // Every gallery page: the visible photos, then one locked slide per withheld private photo.
  const slideCount = photos.length + lockedPhotoCount;
  const hasPhotos = slideCount > 0;
  const slideKeys = Array.from({ length: slideCount }, (_, index) => photos[index]?.uri ?? `locked-${index}`);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleScroll = Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
    useNativeDriver: false,
    listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      // Update the "1/3" counter live while dragging, not just once the
      // swipe settles, so it tracks the photo currently in view.
      const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      setActiveIndex((previous) => (previous === index ? previous : index));
    },
  });

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActiveIndex(Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH));
  };

  return (
    <View style={styles.container}>
      {hasPhotos ? (
        <Animated.ScrollView
          horizontal
          pagingEnabled
          scrollEnabled={slideCount > 1}
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={handleScrollEnd}
        >
          {photos.map((photo, index) => (
            <View key={photo.uri + index} style={styles.photo}>
              <Image source={{ uri: photo.uri }} style={styles.photo} resizeMode="cover" />
              {photo.isBlurred && (
                <View style={styles.privateBadge}>
                  <Ionicons name="lock-open" size={12} color={colors.textInverse} />
                  <Text style={styles.privateBadgeText}>{t('profileView.photos.private')}</Text>
                </View>
              )}
            </View>
          ))}
          {Array.from({ length: lockedPhotoCount }, (_, index) => (
            <LockedPhotoSlide
              key={`locked-${index}`}
              width={SCREEN_WIDTH}
              height={GALLERY_HEIGHT}
              state={lockedPhotosState}
              lockedCount={lockedPhotoCount}
              onUnlock={onUnlockPhotos}
            />
          ))}
        </Animated.ScrollView>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="person" size={96} color="rgba(255,255,255,0.35)" />
        </View>
      )}

      <LinearGradient colors={colors.gradients.card} style={styles.bottomGradient} pointerEvents="none" />
      <View style={styles.topGradient} pointerEvents="none" />

      {slideCount > 1 && (
        <View style={[styles.segments, { top: insets.top + spacing.sm }]} pointerEvents="none">
          {slideKeys.map((key, index) => {
            const fillWidth = scrollX.interpolate({
              inputRange: [(index - 1) * SCREEN_WIDTH, index * SCREEN_WIDTH],
              outputRange: ['0%', '100%'],
              extrapolate: 'clamp',
            });

            return (
              <View key={key} style={styles.segmentTrack}>
                <Animated.View style={[styles.segmentFill, { width: fillWidth }]} />
              </View>
            );
          })}
        </View>
      )}

      <View style={[styles.topBar, { top: insets.top + spacing.xl }]}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8}>
          <Ionicons name="chevron-back" size={26} color={colors.textInverse} />
        </Pressable>

        <View style={styles.topBarRight}>
          {slideCount > 1 && (
            <View style={styles.photoCountBadge} accessibilityLabel={`Photo ${activeIndex + 1} of ${slideCount}`}>
              <Ionicons name="images" size={13} color={colors.textInverse} />
              <Text style={styles.photoCountText}>
                {activeIndex + 1}/{slideCount}
              </Text>
            </View>
          )}
          <Pressable
            onPress={onToggleFavourite}
            disabled={isFavouriting}
            accessibilityRole="button"
            accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            hitSlop={8}
          >
            {isFavouriting ? (
              <ActivityIndicator size="small" color={colors.textInverse} />
            ) : (
              <Ionicons
                name={isFavourite ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavourite ? colors.danger : colors.textInverse}
              />
            )}
          </Pressable>
          <Pressable onPress={onOpenMenu} accessibilityRole="button" accessibilityLabel="More options" hitSlop={8}>
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.textInverse} />
          </Pressable>
        </View>
      </View>

      {canShowNavigation && (
        <View style={styles.navRow} pointerEvents="box-none">
          <NavButton direction="back" visible={hasPrevious} onPress={onPrevious} label="Previous profile" />
          <NavButton direction="forward" visible={hasNext} onPress={onNext} label="Next profile" />
        </View>
      )}

      <View style={styles.overlayBottom}>
        <ProfileHeaderInfo
          name={name}
          age={age}
          heightLabel={heightLabel}
          occupation={occupation}
          city={city}
          lastActiveLabel={lastActiveLabel}
          managedBy={managedBy}
          isIdentityVerified={isIdentityVerified}
        />
      </View>
    </View>
  );
}

interface NavButtonProps {
  direction: 'back' | 'forward';
  visible: boolean;
  onPress: () => void;
  label: string;
}

function NavButton({ direction, visible, onPress, label }: NavButtonProps) {
  if (!visible) {
    return <View style={styles.navButton} />;
  }

  return (
    <Pressable
      onPress={onPress}
      style={styles.navButton}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
    >
      <Ionicons
        name={direction === 'back' ? 'chevron-back' : 'chevron-forward'}
        size={20}
        color={colors.textInverse}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: GALLERY_HEIGHT,
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: {
    width: SCREEN_WIDTH,
    height: GALLERY_HEIGHT,
    backgroundColor: colors.photoPlaceholder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: SCREEN_WIDTH,
    height: GALLERY_HEIGHT,
  },
  privateBadge: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  privateBadgeText: {
    ...typography.caption,
    color: colors.textInverse,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%',
  },
  topBar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarRight: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  navRow: {
    position: 'absolute',
    top: '42%',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  segments: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segmentTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
  },
  segmentFill: {
    height: '100%',
    backgroundColor: colors.surface,
  },
  photoCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  photoCountText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '700',
  },
  overlayBottom: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing.lg,
  },
});
