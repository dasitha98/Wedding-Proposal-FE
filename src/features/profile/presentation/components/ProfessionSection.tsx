import { useTranslation } from 'react-i18next';

import { InfoList, Section } from '../../../../shared/components';
import type { InfoListItem } from '../../../../shared/components';
import type { Profession } from '../../domain/entities/Profession';
import { incomeRangeLabel, jobStatusLabel } from '../constants/profileLabels';

interface ProfessionSectionProps {
  profession: Profession;
}

export function ProfessionSection({ profession }: ProfessionSectionProps) {
  const { t } = useTranslation();

  const items: InfoListItem[] = [
    { label: t('profileView.education.jobStatus'), value: jobStatusLabel(t, profession.jobStatus), icon: 'briefcase-outline' },
    { label: t('profileView.education.occupation'), value: profession.occupation, icon: 'construct-outline' },
    { label: t('profileView.education.income'), value: incomeRangeLabel(t, profession.incomeRange), icon: 'cash-outline' },
  ];

  return (
    <Section title={t('profileView.sections.profession')}>
      <InfoList items={items} />
    </Section>
  );
}
