import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { Sibling } from '../../domain/entities/Family';
import {
  maritalStatusLabel,
  siblingRelationshipLabel,
} from '../constants/profileLabels';

interface SiblingListProps {
  siblings: Sibling[];
}

export function SiblingList({ siblings }: SiblingListProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  if (siblings.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setIsExpanded((current) => !current)}
        style={styles.toggle}
        accessibilityRole="button"
        accessibilityLabel={
          isExpanded
            ? t('profileView.family.hideSiblingDetails')
            : t('profileView.family.showSiblingDetails')
        }
      >
        <Text style={styles.toggleLabel}>{t('profileView.family.showSiblingDetails')}</Text>
        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.primaryDark} />
      </Pressable>

      {isExpanded && (
        <View style={styles.list}>
          {siblings.map((sibling, index) => (
            <View key={index} style={styles.chip}>
              <Text style={styles.chipText}>
                {siblingRelationshipLabel(t, sibling.relationship)} · {maritalStatusLabel(t, sibling.maritalStatus)}
                {sibling.occupation ? ` · ${sibling.occupation}` : ''}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.sm,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  toggleLabel: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  list: {
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  chip: {
    backgroundColor: colors.stripeAlt,
    borderRadius: radii.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chipText: {
    ...typography.caption,
    color: colors.text,
  },
});
