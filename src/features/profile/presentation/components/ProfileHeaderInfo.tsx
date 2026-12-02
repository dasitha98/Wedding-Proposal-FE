import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { colors, spacing, typography } from '../../../../shared/theme';
import type { ManagedBy } from '../../domain/entities/ProfileEnums';

function managedByLabel(t: TFunction, managedBy: ManagedBy): string {
  switch (managedBy) {
    case 'self':
      return t('profileView.header.managedBySelf');
    case 'parent':
      return t('profileView.header.managedByParent');
    case 'guardian':
      return t('profileView.header.managedByGuardian');
  }
}

interface ProfileHeaderInfoProps {
  name: string;
  age: number;
  heightLabel: string;
  occupation: string;
  city: string;
  lastActiveLabel: string;
  managedBy: ManagedBy | null;
  isIdentityVerified: boolean;
}

export function ProfileHeaderInfo({
  name,
  age,
  heightLabel,
  occupation,
  city,
  lastActiveLabel,
  managedBy,
  isIdentityVerified,
}: ProfileHeaderInfoProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.nameRow}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={14} color={colors.textInverse} />
        </View>
        <Text style={styles.name}>{name}</Text>
        {isIdentityVerified && (
          <Ionicons name="checkmark-circle" size={18} color={colors.secondary} />
        )}
      </View>

      <View style={styles.metaRow}>
        <MetaItem icon="gift-outline" label={t('profileView.header.ageYears', { age })} />
        <MetaItem icon="resize-outline" label={heightLabel} />
        <MetaItem icon="briefcase-outline" label={occupation} />
      </View>
      <MetaItem icon="location-outline" label={city} />

      <View style={styles.pillRow}>
        <Pill icon="time-outline" label={lastActiveLabel} />
        {managedBy && <Pill label={managedByLabel(t, managedBy)} />}
      </View>
    </View>
  );
}

interface MetaItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}

function MetaItem({ icon, label }: MetaItemProps) {
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={14} color={colors.secondary} />
      <Text style={styles.metaLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

interface PillProps {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
}

function Pill({ icon, label }: PillProps) {
  return (
    <View style={styles.pill}>
      {icon && <Ionicons name={icon} size={12} color={colors.textInverse} />}
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    ...typography.h1,
    fontSize: 24,
    color: colors.textInverse,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaLabel: {
    ...typography.bodyStrong,
    color: colors.textInverse,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  pillLabel: {
    ...typography.caption,
    color: colors.textInverse,
  },
});
