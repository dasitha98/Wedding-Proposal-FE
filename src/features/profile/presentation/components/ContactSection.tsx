import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Section } from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { LockedContentCard } from '../../../subscription';
import type { AccessState } from '../../domain/entities/ProfileAccess';

interface ContactSectionProps {
  state: AccessState;
  phoneNumber: string | null;
  onSubscribe: () => void;
}

/** The owner's contact number, or why the viewer can't see it yet. */
export function ContactSection({ state, phoneNumber, onSubscribe }: ContactSectionProps) {
  const { t } = useTranslation();

  return (
    <Section title={t('profileView.contact.title')}>
      {state === 'unlocked' && phoneNumber ? (
        <Pressable
          style={styles.row}
          onPress={() => void Linking.openURL(`tel:${phoneNumber.replace(/[^\d+]/g, '')}`)}
          accessibilityRole="link"
          accessibilityLabel={t('profileView.contact.call', { phoneNumber })}
        >
          <View style={styles.icon}>
            <Ionicons name="call" size={18} color={colors.onPrimary} />
          </View>
          <Text style={styles.number} selectable>
            {phoneNumber}
          </Text>
        </Pressable>
      ) : (
        <LockedContentCard
          state={state === 'unlocked' ? 'notShared' : state}
          subject="contact"
          onSubscribe={onSubscribe}
        />
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    minHeight: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    ...typography.bodyStrong,
    color: colors.text,
  },
});
