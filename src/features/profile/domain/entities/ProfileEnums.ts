export type Gender = "male" | "female";
export type MaritalStatus =
  | "neverMarried"
  | "divorced"
  | "widowed"
  | "separated"
  | "awaitingDivorce"
  | "limitedToSignature";
export type ManagedBy = "self" | "parent" | "guardian";

export type RelationshipStatus =
  | "none"
  | "sent"
  | "pending"
  | "accepted"
  | "declined"
  | "blocked"
  | "connected"
  | "unavailable";

export type EducationStatus =
  | "ol"
  | "al"
  | "diploma"
  | "bachelors"
  | "masters"
  | "doctorate"
  | "professional"
  | "other";

export type JobStatus =
  | "employed"
  | "selfEmployed"
  | "businessOwner"
  | "unemployed"
  | "student"
  | "other";

export type QualificationStatus = "currentlyFollowing" | "completed";

export type IncomeRange =
  | "below25k"
  | "25kTo50k"
  | "50kTo100k"
  | "100kTo250k"
  | "250kTo500k"
  | "500kTo1m"
  | "above1m"
  | "preferNotToSay";

export type AssetsStatus = "notAvailable" | "available" | "preferNotToSay";

export type LifestyleHabit = "yes" | "no" | "occasionally" | "preferNotToSay";

export type SiblingRelationship =
  | "olderBrother"
  | "youngerBrother"
  | "olderSister"
  | "youngerSister";
