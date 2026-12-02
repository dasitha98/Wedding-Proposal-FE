import { useTranslation } from 'react-i18next';

import { InfoList, Section } from '../../../../shared/components';
import type { InfoListItem } from '../../../../shared/components';
import type { Education } from '../../domain/entities/Education';
import { educationStatusLabel, qualificationStatusLabel } from '../constants/profileLabels';

interface EducationSectionProps {
  education: Education;
}

export function EducationSection({ education }: EducationSectionProps) {
  const { t } = useTranslation();

  const items: InfoListItem[] = [
    { label: t('profileView.education.qualification'), value: educationStatusLabel(t, education.qualification), icon: 'ribbon-outline' },
    { label: t('profileView.education.qualificationStatus'), value: qualificationStatusLabel(t, education.qualificationStatus), icon: 'school-outline' },
  ];

  return (
    <Section title={t('profileView.sections.education')}>
      <InfoList items={items} />
    </Section>
  );
}
