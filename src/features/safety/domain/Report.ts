export type ReportReason =
  | 'fakeProfile'
  | 'inappropriateContent'
  | 'harassment'
  | 'spam'
  | 'scam'
  | 'underage'
  | 'other';

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'fakeProfile', label: 'Fake profile or impersonation' },
  { value: 'inappropriateContent', label: 'Inappropriate photos or content' },
  { value: 'harassment', label: 'Harassment or abuse' },
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'scam', label: 'Scam or asking for money' },
  { value: 'underage', label: 'Appears to be under 18' },
  { value: 'other', label: 'Something else' },
];

export interface ReportInput {
  profileId: string;
  reason: ReportReason;
  details?: string;
  /** A message the reported user sent you, when reporting from a chat. */
  messageId?: string;
  /** Also block the user in the same step. */
  block: boolean;
}

export const MAX_REPORT_DETAILS = 1000;
