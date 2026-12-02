import { StyleSheet, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Chip, Section } from '../../../../shared/components';
import { spacing } from '../../../../shared/theme';

interface InterestsSectionProps {
  interests: string[];
}

export function InterestsSection({ interests }: InterestsSectionProps) {
  const { t } = useTranslation();

  if (interests.length === 0) {
    return null;
  }

  return (
    <Section title={t('profileView.sections.interests')}>
      <View style={styles.wrap}>
        {interests.map((interest) => (
          <Chip key={interest} label={interest} />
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
