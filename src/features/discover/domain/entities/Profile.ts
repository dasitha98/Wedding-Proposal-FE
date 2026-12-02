import type { MaritalStatus } from './FilterOptions';

export type Gender = 'male' | 'female';

export interface Profile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  bio: string;
  country: string;
  /** Only present when country is Sri Lanka. */
  district?: string;
  /** Only present when country is Sri Lanka. */
  city?: string;
  religion: string;
  race: string;
  /** Only present for religions where caste is culturally applicable. */
  caste?: string;
  maritalStatus: MaritalStatus;
  /** Not surfaced by the backend in browse listings — phone numbers stay private until connected. */
  phoneNumber?: string;
  jobTitle: string;
  /** ISO date the proposal/profile was created, used for newest/oldest sorting. */
  joinedAt: string;
  /** Paid membership tier, distinct from identity verification. */
  isGold: boolean;
  photos: string[];
  interests: string[];
  isVerified: boolean;
}
