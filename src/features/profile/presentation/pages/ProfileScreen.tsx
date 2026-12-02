import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { useAuthGate } from '../../../auth';
import { EmptyState } from '../../../../shared/components';
import { colors, spacing } from '../../../../shared/theme';
import { instantScrollToTop } from '../../../../shared/utils/instantScrollToTop';
import { getFullName } from '../../domain/entities/Profile';
import { useProfileGate } from '../context/ProfileGateContext';
import { AboutMeSection } from '../components/AboutMeSection';
import { BasicInfoSection } from '../components/BasicInfoSection';
import { EducationSection } from '../components/EducationSection';
import { ProfessionSection } from '../components/ProfessionSection';
import { FamilySection } from '../components/FamilySection';
import { HobbiesSection } from '../components/HobbiesSection';
import { InterestsSection } from '../components/InterestsSection';
import { OtherDetailsSection } from '../components/OtherDetailsSection';
import { ProfileActionBar } from '../components/ProfileActionBar';
import { ProfileActionSheet } from '../components/ProfileActionSheet';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileSkeleton } from '../components/ProfileSkeleton';
import { ResidencySection } from '../components/ResidencySection';
import { useCancelRequest } from '../hooks/useCancelRequest';
import { useFavourite } from '../hooks/useFavourite';
import { useProfile } from '../hooks/useProfile';
import { useSendRequest } from '../hooks/useSendRequest';
import { BlockDialog, ReportModal } from '../../../safety';
import { BlockedNotice } from '../components/BlockedNotice';

type ProfileScreenRouteProp = RouteProp<RootStackParamList, 'Profile'>;
type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { params } = useRoute<ProfileScreenRouteProp>();
  const { profileId, profileIds } = params;

  const { profile, isLoading, isError, error, refetch } = useProfile(profileId);
  const sendRequestMutation = useSendRequest(profileId);
  const cancelRequestMutation = useCancelRequest(profileId);
  const favouriteMutation = useFavourite(profileId);
  const { requireAuth } = useAuthGate();
  const { requireProfile } = useProfileGate();
  const [isMenuVisible, setMenuVisible] = useState(false);
  const [isReportVisible, setReportVisible] = useState(false);
  const [isBlockDialogVisible, setBlockDialogVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Prev/Next switches profileId via setParams on this same mounted screen (not a fresh
  // navigation), so the ScrollView otherwise keeps whatever position the previous profile was
  // scrolled to — reset it whenever the profile being viewed changes.
  useEffect(() => {
    instantScrollToTop(scrollRef.current);
  }, [profileId]);

  const currentIndex = profileIds?.indexOf(profileId) ?? -1;
  const canShowNavigation = !!profileIds && profileIds.length > 1 && currentIndex >= 0;

  const goToProfile = (index: number) => {
    if (!profileIds) return;
    navigation.setParams({ profileId: profileIds[index], profileIds });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right']}>
        <ProfileSkeleton />
      </SafeAreaView>
    );
  }

  if (isError || !profile) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <EmptyState
          icon="alert-circle"
          title="Profile unavailable"
          subtitle={error instanceof Error ? error.message : 'Please try again.'}
          actionLabel="Try again"
          onAction={refetch}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.flex}>
        <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <ProfileHeader
            photos={profile.photos}
            name={getFullName(profile)}
            age={profile.age}
            heightLabel={profile.basicInfo.heightLabel}
            occupation={profile.profession.occupation}
            city={profile.city}
            lastActiveLabel={profile.lastActiveLabel}
            managedBy={profile.managedBy}
            isIdentityVerified={profile.verification.identityVerified}
            isFavourite={profile.isFavourite}
            isFavouriting={favouriteMutation.isPending}
            onToggleFavourite={() => requireAuth(() => requireProfile(() => favouriteMutation.mutate()))}
            onBack={() => navigation.goBack()}
            onOpenMenu={() => setMenuVisible(true)}
            canShowNavigation={canShowNavigation}
            hasPrevious={currentIndex > 0}
            hasNext={canShowNavigation && currentIndex < (profileIds?.length ?? 0) - 1}
            onPrevious={() => goToProfile(currentIndex - 1)}
            onNext={() => goToProfile(currentIndex + 1)}
          />

          <View style={styles.content}>
            <AboutMeSection aboutMe={profile.aboutMe} />
            <BasicInfoSection basicInfo={profile.basicInfo} />
            <EducationSection education={profile.education} />
            <ProfessionSection profession={profile.profession} />
            <ResidencySection residency={profile.residency} />
            <FamilySection family={profile.family} />
            <OtherDetailsSection assets={profile.assets} lifestyle={profile.lifestyle} />
            <HobbiesSection hobbies={profile.hobbies} />
            <InterestsSection interests={profile.interests} />
          </View>
        </ScrollView>

        {profile.isBlocked ? (
          <BlockedNotice name={getFullName(profile)} onUnblock={() => setBlockDialogVisible(true)} />
        ) : (
          <ProfileActionBar
            relationshipStatus={profile.relationshipStatus}
            isSending={sendRequestMutation.isPending}
            onSendRequest={() => requireAuth(() => requireProfile(() => sendRequestMutation.mutate()))}
            onMessage={() =>
              navigation.navigate('Chat', {
                profileId,
                profileName: getFullName(profile),
                profilePhoto: profile.photos[0]?.uri,
              })
            }
          />
        )}
      </View>

      <ProfileActionSheet
        visible={isMenuVisible}
        onClose={() => setMenuVisible(false)}
        profileName={getFullName(profile)}
        relationshipStatus={profile.relationshipStatus}
        verification={profile.verification}
        isBlocked={profile.isBlocked}
        onReport={() => requireAuth(() => setReportVisible(true))}
        onToggleBlock={() => requireAuth(() => setBlockDialogVisible(true))}
        onCancelRequest={() => cancelRequestMutation.mutate()}
      />

      <ReportModal
        visible={isReportVisible}
        profileId={profileId}
        profileName={getFullName(profile)}
        onClose={() => setReportVisible(false)}
      />

      <BlockDialog
        visible={isBlockDialogVisible}
        profileId={profileId}
        profileName={getFullName(profile)}
        isBlocked={profile.isBlocked}
        onClose={() => setBlockDialogVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
});
