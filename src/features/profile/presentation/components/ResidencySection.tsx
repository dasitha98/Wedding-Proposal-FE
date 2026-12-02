import { useTranslation } from 'react-i18next';

import { InfoList, Section } from '../../../../shared/components';
import type { Residency } from '../../domain/entities/Residency';

interface ResidencySectionProps {
  residency: Residency;
}

export function ResidencySection({ residency }: ResidencySectionProps) {
  const { t } = useTranslation();

  return (
    <Section title={t('profileView.sections.residency')}>
      <InfoList
        items={[
          { label: t('profileView.residency.city'), value: residency.city, icon: 'location-outline' },
          { label: t('profileView.residency.district'), value: residency.district, icon: 'map-outline' },
          { label: t('profileView.residency.country'), value: residency.country, icon: 'flag-outline' },
        ]}
      />
    </Section>
  );
}
