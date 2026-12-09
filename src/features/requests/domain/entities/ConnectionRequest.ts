import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';

export type ConnectionRequestStatus = 'sent' | 'pending' | 'accepted' | 'declined' | 'blocked';

export interface ConnectionRequest {
  id: string;
  profile: ProfileSummary;
  status: ConnectionRequestStatus;
  createdAt: string;
  /** The message the request carries (currently always the default greeting). */
  message: string;
}
