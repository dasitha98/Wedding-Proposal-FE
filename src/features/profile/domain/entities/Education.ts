import type { EducationStatus, QualificationStatus } from './ProfileEnums';

export interface Education {
  /** Highest/most recent qualification level, e.g. bachelors, masters. */
  qualification: EducationStatus;
  /** Whether that qualification is still in progress or has been completed. */
  qualificationStatus: QualificationStatus;
}
