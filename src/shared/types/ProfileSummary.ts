/** Lightweight profile shape for list screens (requests, saved, conversations) that don't
 * need the full discover Profile entity's filter-relevant fields. */
export interface ProfileSummary {
  id: string;
  name: string;
  age: number;
  photo: string | null;
  city: string;
  lastActiveLabel: string;
  isGold: boolean;
  isOnline: boolean;
}
