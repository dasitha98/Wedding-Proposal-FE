import { StyleSheet, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Chip, Section } from '../../../../shared/components';
import { spacing } from '../../../../shared/theme';

interface HobbiesSectionProps {
  hobbies: string[];
}

export function HobbiesSection({ hobbies }: HobbiesSectionProps) {
  const { t } = useTranslation();

  if (hobbies.length === 0) {
    return null;
  }

  return (
    <Section title={t('profileView.sections.hobbiesInterests')}>
      <View style={styles.wrap}>
        {hobbies.map((hobby) => (
          <Chip key={hobby} label={hobby} />
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
