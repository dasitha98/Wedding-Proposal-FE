/** Wire shape for the backend's ProfileSummaryResponse — shared by any feature's http api
 * that consumes a list of lightweight profile summaries (requests, saved, conversations). */
export interface BackendProfileSummary {
  id: string;
  firstName: string;
  lastName: string;
  photo: string | null;
  age: number;
  city: string;
  lastActiveLabel: string;
  isGold: boolean;
  isOnline: boolean;
}
