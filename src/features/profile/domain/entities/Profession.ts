import type { IncomeRange, JobStatus } from './ProfileEnums';

export interface Profession {
  jobStatus: JobStatus;
  occupation: string;
  incomeRange: IncomeRange;
}
