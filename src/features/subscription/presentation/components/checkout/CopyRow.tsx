import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../../../../../shared/theme';

interface CopyRowProps {
  label: string;
  value: string;
  /** Larger, monospaced value: account numbers and the order reference. */
  emphasize?: boolean;
  tone?: 'dark' | 'light';
}

/** A label/value pair with a one-tap copy button that confirms with a check mark. */
export function CopyRow({ label, value, emphasize = false, tone = 'dark' }: CopyRowProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.warn('Copy failed', error);
    }
  };

  const isDark = tone === 'dark';
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={[styles.label, isDark ? styles.labelDark : styles.labelLight]}>{label}</Text>
        <Text
          style={[styles.value, isDark ? styles.valueDark : styles.valueLight, emphasize && styles.valueEmphasis]}
          selectable
        >
          {value}
        </Text>
      </View>
      <Pressable
        onPress={copy}
        hitSlop={8}
        style={[styles.button, isDark ? styles.buttonDark : styles.buttonLight, copied && styles.buttonCopied]}
        accessibilityRole="button"
        accessibilityLabel={copied ? t('subscription.checkout.copied') : t('subscription.checkout.copyLabel', { label })}
      >
        <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={15} color={copied ? colors.onPrimary : isDark ? colors.primary : colors.text} />
        <Text style={[styles.buttonText, { color: copied ? colors.onPrimary : isDark ? colors.primary : colors.text }]}>
          {copied ? t('subscription.checkout.copied') : t('subscription.checkout.copy')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...typography.caption,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  labelDark: {
    color: 'rgba(255,255,255,0.55)',
  },
  labelLight: {
    color: colors.textMuted,
  },
  value: {
    ...typography.bodyStrong,
  },
  valueDark: {
    color: colors.textInverse,
  },
  valueLight: {
    color: colors.text,
  },
  valueEmphasis: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 34,
    paddingHorizontal: spacing.sm2,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  buttonDark: {
    borderColor: 'rgba(254,196,22,0.5)',
  },
  buttonLight: {
    borderColor: colors.border,
  },
  buttonCopied: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
