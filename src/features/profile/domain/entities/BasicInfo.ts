import type { Gender, MaritalStatus } from './ProfileEnums';

export interface BasicInfo {
  gender: Gender;
  race: string;
  religion: string;
  caste: string;
  /** Privacy-aware format, e.g. "1997-08-**" — never the full date of birth. */
  dateOfBirthMasked: string;
  maritalStatus: MaritalStatus;
  heightLabel: string;
}
