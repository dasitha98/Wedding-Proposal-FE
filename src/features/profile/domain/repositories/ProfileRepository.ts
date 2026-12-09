import type { Assets } from '../entities/Assets';
import type { BasicInfo } from '../entities/BasicInfo';
import type { Education } from '../entities/Education';
import type { Family } from '../entities/Family';
import type { Lifestyle } from '../entities/Lifestyle';
import type { ManagedBy } from '../entities/ProfileEnums';
import type { Profile, ProfilePhoto } from '../entities/Profile';
import type { Profession } from '../entities/Profession';
import type { Residency } from '../entities/Residency';

export interface MyProfileUpdateInput {
  firstName?: string;
  lastName?: string;
  managedBy?: ManagedBy;
  photos?: ProfilePhoto[];
  aboutMe?: string;
  hobbies?: string[];
  interests?: string[];
  basicInfo?: Partial<BasicInfo>;
  education?: Partial<Education>;
  profession?: Partial<Profession>;
  residency?: Partial<Residency>;
  family?: Partial<Pick<Family, 'fatherOccupation' | 'motherOccupation' | 'siblingCount' | 'siblings'>>;
  lifestyle?: Partial<Lifestyle>;
  assets?: Partial<Assets>;
  /** An empty phoneNumber removes it. */
  contact?: { phoneNumber?: string; showToConnections?: boolean };
}

export interface ProfileRepository {
  getProfile(profileId: string): Promise<Profile>;
  sendRequest(profileId: string): Promise<Profile>;
  cancelRequest(profileId: string): Promise<Profile>;
  toggleFavourite(profileId: string): Promise<Profile>;

  /** Returns the signed-in user's own matrimonial profile, creating a blank one on first access. */
  getMyProfile(userId: string, fallbackName: string): Promise<Profile>;
  updateMyProfile(userId: string, input: MyProfileUpdateInput): Promise<Profile>;
}
