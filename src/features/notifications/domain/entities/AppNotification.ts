export type NotificationType = 'requestReceived' | 'requestAccepted' | 'requestDeclined' | 'profileViewed';

/** One entry in the member's in-app notification feed. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  /** English text from the server; the app shows a localized version by `type` instead. */
  title: string;
  body: string;
  /** The profile the notification is about — tapping opens it. */
  relatedProfileId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  hasMore: boolean;
  unreadCount: number;
}
