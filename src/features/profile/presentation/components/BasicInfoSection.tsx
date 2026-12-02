import { useTranslation } from "react-i18next";

import { InfoList, Section } from "../../../../shared/components";
import type { InfoListItem } from "../../../../shared/components";
import type { BasicInfo } from "../../domain/entities/BasicInfo";
import {
  casteLabel,
  genderLabel,
  maritalStatusLabel,
  raceLabel,
  religionLabel,
} from "../constants/profileLabels";

interface BasicInfoSectionProps {
  basicInfo: BasicInfo;
}

export function BasicInfoSection({ basicInfo }: BasicInfoSectionProps) {
  const { t } = useTranslation();

  const items: InfoListItem[] = [
    {
      label: t("profileView.basic.gender"),
      value: genderLabel(t, basicInfo.gender),
      icon: "male-female-outline",
    },
    {
      label: t("profileView.basic.race"),
      value: raceLabel(t, basicInfo.race),
      icon: "flag-outline",
    },
    {
      label: t("profileView.basic.religion"),
      value: religionLabel(t, basicInfo.religion),
      icon: "sparkles-outline",
    },
  ];

  if (basicInfo.caste) {
    items.push({
      label: t("profileView.basic.caste"),
      value: casteLabel(t, basicInfo.caste),
      icon: "ribbon-outline",
    });
  }

  items.push(
    {
      label: t("profileView.basic.birthday"),
      value: basicInfo.dateOfBirthMasked,
      icon: "gift-outline",
    },
    {
      label: t("profileView.basic.marriageStatus"),
      value: maritalStatusLabel(t, basicInfo.maritalStatus),
      icon: "heart-outline",
    },
    { label: t("profileView.basic.height"), value: basicInfo.heightLabel, icon: "resize-outline" },
  );

  return (
    <Section title={t("profileView.sections.basic")}>
      <InfoList items={items} />
    </Section>
  );
}
