import { useTranslation } from 'react-i18next';

import { InfoList, Section } from '../../../../shared/components';
import type { InfoListItem } from '../../../../shared/components';
import type { Family } from '../../domain/entities/Family';
import { SiblingList } from './SiblingList';

interface FamilySectionProps {
  family: Family;
}

export function FamilySection({ family }: FamilySectionProps) {
  const { t } = useTranslation();

  const hasAnyData =
    family.fatherOccupation || family.motherOccupation || family.siblingCount > 0;

  if (!hasAnyData) {
    return null;
  }

  const items: InfoListItem[] = [];

  if (family.fatherOccupation) {
    items.push({ label: t('profileView.family.fatherJob'), value: family.fatherOccupation, icon: 'man-outline' });
  }
  if (family.motherOccupation) {
    items.push({ label: t('profileView.family.motherJob'), value: family.motherOccupation, icon: 'woman-outline' });
  }
  items.push({ label: t('profileView.family.siblings'), value: String(family.siblingCount), icon: 'people-outline' });

  return (
    <Section title={t('profileView.sections.familyDetails')}>
      <InfoList items={items} />
      <SiblingList siblings={family.siblings} />
    </Section>
  );
}
