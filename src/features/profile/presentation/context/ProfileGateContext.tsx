import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

import { navigationRef } from '../../../../app/navigation/navigationRef';
import { useAppSelector } from '../../../../app/store/hooks';
import { isProfileCreated } from '../../domain/entities/Profile';
import { useMyProfile } from '../hooks/useMyProfile';
import { CompleteProfileModal } from '../components/CompleteProfileModal';

interface ProfileGateContextValue {
  hasProfile: boolean;
  requireProfile: (action: () => void) => void;
}

const ProfileGateContext = createContext<ProfileGateContextValue | null>(null);

/**
 * Signed-in members without a completed profile can browse Discover and profile details but
 * nothing else — every other interaction is gated behind a prompt to finish their own profile
 * first. Guests are unaffected here; AuthGateContext handles them separately.
 */
export function ProfileGateProvider({ children }: { children: ReactNode }) {
  const isSignedIn = useAppSelector((state) => state.auth.status === 'signedIn');
  const user = useAppSelector((state) => state.auth.user);
  const fallbackName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const { profile } = useMyProfile(isSignedIn ? (user?.id ?? '') : '', fallbackName);
  // While signed in and still loading, don't block yet — avoids a flash of the prompt before data arrives.
  const hasProfile = !isSignedIn || !profile || isProfileCreated(profile);
  const [isPromptVisible, setPromptVisible] = useState(false);

  const requireProfile = useCallback(
    (action: () => void) => {
      if (!hasProfile) {
        setPromptVisible(true);
        return;
      }
      action();
    },
    [hasProfile]
  );

  return (
    <ProfileGateContext.Provider value={{ hasProfile, requireProfile }}>
      {children}
      <CompleteProfileModal
        visible={isPromptVisible}
        onClose={() => setPromptVisible(false)}
        onCompleteProfile={() => {
          setPromptVisible(false);
          if (navigationRef.isReady()) navigationRef.navigate('EditProfile');
        }}
      />
    </ProfileGateContext.Provider>
  );
}

export function useProfileGate() {
  const ctx = useContext(ProfileGateContext);
  if (!ctx) throw new Error('useProfileGate must be used within a ProfileGateProvider');
  return ctx;
}
