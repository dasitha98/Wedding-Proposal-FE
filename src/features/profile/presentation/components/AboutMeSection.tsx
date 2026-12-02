import { StyleSheet, Text } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Section } from '../../../../shared/components';
import { colors, typography } from '../../../../shared/theme';

interface AboutMeSectionProps {
  aboutMe?: string;
}

export function AboutMeSection({ aboutMe }: AboutMeSectionProps) {
  const { t } = useTranslation();

  if (!aboutMe) {
    return null;
  }

  return (
    <Section title={t('profileView.sections.aboutMe')}>
      <Text style={styles.text}>{aboutMe}</Text>
    </Section>
  );
}

const styles = StyleSheet.create({
  text: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
  },
});
