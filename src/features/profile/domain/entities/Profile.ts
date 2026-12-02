import type { Assets } from './Assets';
import type { BasicInfo } from './BasicInfo';
import type { Education } from './Education';
import type { Family } from './Family';
import type { Lifestyle } from './Lifestyle';
import type { ManagedBy, RelationshipStatus } from './ProfileEnums';
import type { Profession } from './Profession';
import type { Residency } from './Residency';
import type { Verification } from './Verification';

export interface ProfilePhoto {
  uri: string;
  /** Whether this photo renders blurred to viewers — the owner's choice, toggled per photo. */
  isBlurred: boolean;
}

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  /** Up to 3 self-uploaded photos, in display order. */
  photos: ProfilePhoto[];
  age: number;
  city: string;
  lastActiveLabel: string;
  isOnline: boolean;
  /** The viewer has blocked this profile — they can still open it to unblock. */
  isBlocked: boolean;
  managedBy: ManagedBy | null;
  isFavourite: boolean;
  relationshipStatus: RelationshipStatus;
  basicInfo: BasicInfo;
  education: Education;
  profession: Profession;
  residency: Residency;
  family: Family;
  lifestyle: Lifestyle;
  assets: Assets;
  hobbies: string[];
  /** Relationship-oriented interests, e.g. "Open Relationship", "Living Together" — distinct from hobbies. */
  interests: string[];
  verification: Verification;
  // Extensible, optional matrimonial sections — only rendered when present.
  // Future additions (personality, food preferences, languages, religious
  // practices, relocation preference, marriage expectations, ...) follow the
  // same pattern: an optional field here, an optional Section component.
  aboutMe?: string;
}

export function getFullName(profile: Pick<Profile, 'firstName' | 'lastName'>): string {
  return `${profile.firstName} ${profile.lastName}`.trim();
}

/**
 * Whether the member has filled in their own profile, as opposed to still sitting on the
 * blank placeholder the backend seeds on first access.
 */
export function isProfileCreated(profile: Pick<Profile, 'basicInfo'>): boolean {
  const { race, religion, caste, heightLabel } = profile.basicInfo;
  return [race, religion, caste, heightLabel].every((value) => value.trim().length > 0);
}
