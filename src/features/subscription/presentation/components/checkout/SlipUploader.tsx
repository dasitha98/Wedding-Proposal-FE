import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';
import type { SlipFile } from '../../../data/api/subscriptionApi';
import { type SlipSource, useSlipPicker } from '../../hooks/useSlipPicker';

type IconName = keyof typeof Ionicons.glyphMap;

const SOURCES: { source: SlipSource; icon: IconName; key: string }[] = [
  { source: 'camera', icon: 'camera', key: 'camera' },
  { source: 'gallery', icon: 'images', key: 'gallery' },
  { source: 'document', icon: 'document-text', key: 'pdf' },
];

interface SlipUploaderProps {
  slip: SlipFile | null;
  onChange: (slip: SlipFile | null) => void;
  maxBytes: number | null;
  acceptedTypes: string[] | null;
  disabled?: boolean;
}

/** Dashed drop-zone for the bank slip: take a photo, pick one, or choose a PDF, with a preview. */
export function SlipUploader({ slip, onChange, maxBytes, acceptedTypes, disabled = false }: SlipUploaderProps) {
  const { t } = useTranslation();
  const { pick, maxMegabytes } = useSlipPicker({ maxBytes, acceptedTypes });

  const choose = async (source: SlipSource) => {
    const picked = await pick(source);
    if (picked) onChange(picked);
  };

  if (slip) {
    const isPdf = slip.mimeType === 'application/pdf';
    return (
      <View style={styles.preview}>
        {isPdf ? (
          <View style={styles.pdf}>
            <Ionicons name="document-text" size={40} color={colors.danger} />
            <Text style={styles.pdfBadge}>PDF</Text>
          </View>
        ) : (
          <Image source={{ uri: slip.uri }} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
        )}
        <View style={styles.previewInfo}>
          <View style={styles.readyRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primaryDark} />
            <Text style={styles.ready}>{t('subscription.checkout.slip.ready')}</Text>
          </View>
          <Text style={styles.fileName} numberOfLines={1}>
            {slip.name}
          </Text>
          <View style={styles.previewActions}>
            <Pressable onPress={() => choose('gallery')} disabled={disabled} hitSlop={6} accessibilityRole="button">
              <Text style={styles.link}>{t('subscription.checkout.slip.replace')}</Text>
            </Pressable>
            <Pressable onPress={() => onChange(null)} disabled={disabled} hitSlop={6} accessibilityRole="button">
              <Text style={[styles.link, styles.linkDanger]}>{t('subscription.checkout.slip.remove')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.zone}>
      <View style={styles.zoneIcon}>
        <Ionicons name="cloud-upload" size={28} color={colors.primaryDark} />
      </View>
      <Text style={styles.zoneTitle}>{t('subscription.checkout.slip.title')}</Text>
      <Text style={styles.zoneHint}>{t('subscription.checkout.slip.hint', { size: maxMegabytes })}</Text>
      <View style={styles.sources}>
        {SOURCES.map(({ source, icon, key }) => (
          <Pressable
            key={source}
            onPress={() => choose(source)}
            disabled={disabled}
            style={({ pressed }) => [styles.source, pressed && styles.sourcePressed]}
            accessibilityRole="button"
            accessibilityLabel={t(`subscription.checkout.slip.${key}`)}
          >
            <Ionicons name={icon} size={22} color={colors.text} />
            <Text style={styles.sourceText}>{t(`subscription.checkout.slip.${key}`)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: radii.md + 2,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: 'rgba(254,196,22,0.06)',
    gap: spacing.xs,
  },
  zoneIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(254,196,22,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  zoneTitle: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.text,
  },
  zoneHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  sources: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    alignSelf: 'stretch',
  },
  source: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    minHeight: 64,
    borderRadius: radii.sm + 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sourcePressed: {
    backgroundColor: colors.secondary,
  },
  sourceText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '700',
  },
  preview: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md + 2,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: 'rgba(254,196,22,0.06)',
  },
  image: {
    width: 84,
    height: 110,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  pdf: {
    width: 84,
    height: 110,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pdfBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.danger,
  },
  previewInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xs,
  },
  readyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ready: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  fileName: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.xs,
  },
  link: {
    ...typography.bodyStrong,
    color: colors.text,
    textDecorationLine: 'underline',
  },
  linkDanger: {
    color: colors.danger,
  },
});
