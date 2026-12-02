import type { MaritalStatus, SiblingRelationship } from './ProfileEnums';

export interface Sibling {
  relationship: SiblingRelationship;
  maritalStatus: MaritalStatus;
  occupation?: string;
}

export interface Family {
  fatherOccupation?: string;
  motherOccupation?: string;
  siblingCount: number;
  /** Only populated when the profile owner has chosen to share individual sibling records. */
  siblings: Sibling[];
}
