import { useTranslation } from 'react-i18next';

import { InfoList, Section } from '../../../../shared/components';
import type { InfoListItem } from '../../../../shared/components';
import type { Assets } from '../../domain/entities/Assets';
import type { Lifestyle } from '../../domain/entities/Lifestyle';
import { assetsStatusLabel, lifestyleHabitLabel } from '../constants/profileLabels';

interface OtherDetailsSectionProps {
  assets: Assets;
  lifestyle: Lifestyle;
}

export function OtherDetailsSection({ assets, lifestyle }: OtherDetailsSectionProps) {
  const { t } = useTranslation();

  const items: InfoListItem[] = [
    { label: t('profileView.other.assets'), value: assetsStatusLabel(t, assets.status), icon: 'home-outline' },
    {
      label: t('profileView.other.cigarettesAlcohol'),
      value:
        lifestyle.smoking === 'no' && lifestyle.alcohol === 'no'
          ? t('profileView.other.no')
          : t('profileView.other.smokingAlcoholFormat', {
              smoking: lifestyleHabitLabel(t, lifestyle.smoking),
              alcohol: lifestyleHabitLabel(t, lifestyle.alcohol),
            }),
      icon: 'wine-outline',
    },
  ];

  return (
    <Section title={t('profileView.sections.otherDetails')}>
      <InfoList items={items} />
    </Section>
  );
}
