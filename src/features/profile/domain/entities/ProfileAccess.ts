/**
 * Why the viewer can or can't see one gated part of a profile — decided by the backend's
 * ProfileAccessPolicy. The app never unlocks anything itself: locked data is simply absent
 * from the response, this only picks the right call-to-action.
 */
export type AccessState = 'unlocked' | 'connectionRequired' | 'subscriptionRequired' | 'notShared';

export interface ProfileAccess {
  /** The viewer holds a paid (Gold) membership. */
  viewerIsPaid: boolean;
  /** Family, lifestyle and assets details. */
  details: AccessState;
  privatePhotos: AccessState;
  contact: AccessState;
  messaging: AccessState;
}

export function isUnlocked(state: AccessState): boolean {
  return state === 'unlocked';
}
