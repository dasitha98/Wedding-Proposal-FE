import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';

export interface SavedRepository {
  getFavourites(): Promise<ProfileSummary[]>;
  removeFavourite(profileId: string): Promise<void>;
}
