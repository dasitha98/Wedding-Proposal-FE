import type { TFunction } from "i18next";

import type { BasicInfo } from "../../domain/entities/BasicInfo";
import type { Education } from "../../domain/entities/Education";
import type {
  AssetsStatus,
  IncomeRange,
  JobStatus,
  LifestyleHabit,
  ManagedBy,
  QualificationStatus,
  SiblingRelationship,
} from "../../domain/entities/ProfileEnums";

function enumLabel(t: TFunction, namespace: string, value: string): string {
  return t(`enums.${namespace}.${value}`, { defaultValue: value });
}

export const genderLabel = (t: TFunction, value: BasicInfo["gender"]) =>
  enumLabel(t, "gender", value);

export const maritalStatusLabel = (
  t: TFunction,
  value: BasicInfo["maritalStatus"],
) => enumLabel(t, "maritalStatus", value);

export const managedByLabel = (t: TFunction, value: ManagedBy) =>
  enumLabel(t, "managedBy", value);

export const educationStatusLabel = (
  t: TFunction,
  value: Education["qualification"],
) => enumLabel(t, "educationStatus", value);

export const qualificationStatusLabel = (
  t: TFunction,
  value: QualificationStatus,
) => enumLabel(t, "qualificationStatus", value);

export const jobStatusLabel = (t: TFunction, value: JobStatus) =>
  enumLabel(t, "jobStatus", value);

export const incomeRangeLabel = (t: TFunction, value: IncomeRange) =>
  enumLabel(t, "incomeRange", value);

export const assetsStatusLabel = (t: TFunction, value: AssetsStatus) =>
  enumLabel(t, "assetsStatus", value);

export const lifestyleHabitLabel = (t: TFunction, value: LifestyleHabit) =>
  enumLabel(t, "lifestyleHabit", value);

export const siblingRelationshipLabel = (
  t: TFunction,
  value: SiblingRelationship,
) => enumLabel(t, "siblingRelationship", value);

// Race, religion, and caste are free-typed strings (not closed enums), so the
// canonical English value stays the stored/filtered value — only the
// displayed label is translated, falling back to the raw value when a
// profile used a caste/religion/race outside the known translated set.
export const religionLabel = (t: TFunction, value: string) =>
  enumLabel(t, "religion", value);

export const raceLabel = (t: TFunction, value: string) =>
  enumLabel(t, "race", value);

export const casteLabel = (t: TFunction, value: string) =>
  enumLabel(t, "caste", value);

function optionsFor<T extends string>(
  t: TFunction,
  namespace: string,
  values: readonly T[],
) {
  return values.map((value) => ({ value, label: enumLabel(t, namespace, value) }));
}

export const GENDER_VALUES: readonly BasicInfo["gender"][] = ["male", "female"];
export const MARITAL_STATUS_VALUES: readonly BasicInfo["maritalStatus"][] = [
  "neverMarried",
  "divorced",
  "widowed",
  "separated",
  "awaitingDivorce",
  "limitedToSignature",
];
export const MANAGED_BY_VALUES: readonly ManagedBy[] = ["self", "parent", "guardian"];
export const EDUCATION_STATUS_VALUES: readonly Education["qualification"][] = [
  "ol",
  "al",
  "diploma",
  "bachelors",
  "masters",
  "doctorate",
  "professional",
  "other",
];
export const QUALIFICATION_STATUS_VALUES: readonly QualificationStatus[] = [
  "currentlyFollowing",
  "completed",
];
export const JOB_STATUS_VALUES: readonly JobStatus[] = [
  "employed",
  "selfEmployed",
  "businessOwner",
  "unemployed",
  "student",
  "other",
];
export const INCOME_RANGE_VALUES: readonly IncomeRange[] = [
  "below25k",
  "25kTo50k",
  "50kTo100k",
  "100kTo250k",
  "250kTo500k",
  "500kTo1m",
  "above1m",
  "preferNotToSay",
];
export const ASSETS_STATUS_VALUES: readonly AssetsStatus[] = [
  "notAvailable",
  "available",
  "preferNotToSay",
];
export const LIFESTYLE_HABIT_VALUES: readonly LifestyleHabit[] = [
  "yes",
  "no",
  "occasionally",
  "preferNotToSay",
];
export const SIBLING_RELATIONSHIP_VALUES: readonly SiblingRelationship[] = [
  "olderBrother",
  "youngerBrother",
  "olderSister",
  "youngerSister",
];

export const genderOptions = (t: TFunction) => optionsFor(t, "gender", GENDER_VALUES);
export const maritalStatusOptions = (t: TFunction) =>
  optionsFor(t, "maritalStatus", MARITAL_STATUS_VALUES);
export const managedByOptions = (t: TFunction) =>
  optionsFor(t, "managedBy", MANAGED_BY_VALUES);
export const educationStatusOptions = (t: TFunction) =>
  optionsFor(t, "educationStatus", EDUCATION_STATUS_VALUES);
export const qualificationStatusOptions = (t: TFunction) =>
  optionsFor(t, "qualificationStatus", QUALIFICATION_STATUS_VALUES);
export const jobStatusOptions = (t: TFunction) =>
  optionsFor(t, "jobStatus", JOB_STATUS_VALUES);
export const incomeRangeOptions = (t: TFunction) =>
  optionsFor(t, "incomeRange", INCOME_RANGE_VALUES);
export const assetsStatusOptions = (t: TFunction) =>
  optionsFor(t, "assetsStatus", ASSETS_STATUS_VALUES);
export const lifestyleHabitOptions = (t: TFunction) =>
  optionsFor(t, "lifestyleHabit", LIFESTYLE_HABIT_VALUES);
export const siblingRelationshipOptions = (t: TFunction) =>
  optionsFor(t, "siblingRelationship", SIBLING_RELATIONSHIP_VALUES);
