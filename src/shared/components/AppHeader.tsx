import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing, typography } from '../theme';
import { LanguageSelector } from './LanguageSelector';

interface AppHeaderProps {
  /** Current screen's purpose, shown as a subtitle under the app name, e.g. "Edit Profile". */
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  /** Extra header control placed before the language button (e.g. a notification bell). */
  rightAccessory?: ReactNode;
}

export function AppHeader({ title, showBack = false, onBack, rightAccessory }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const [isLanguageSelectorVisible, setLanguageSelectorVisible] = useState(false);

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.row}>
        {showBack && (
          <Pressable
            onPress={onBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
        )}

        <LinearGradient
          colors={colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logoBadge}
        >
          <Ionicons name="flame" size={16} color={colors.onPrimary} />
        </LinearGradient>

        <View style={styles.textBlock}>
          <Text style={styles.brand} numberOfLines={1}>
            Mangala Sihina
          </Text>
          {title && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {title}
            </Text>
          )}
        </View>

        {rightAccessory}

        <Pressable
          onPress={() => setLanguageSelectorVisible(true)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Change language"
          style={styles.languageButton}
        >
          <Ionicons name="language" size={22} color={colors.primaryDark} />
        </Pressable>
      </View>

      <LanguageSelector visible={isLanguageSelectorVisible} onClose={() => setLanguageSelectorVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm2,
  },
  backButton: {
    marginRight: -spacing.xs,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
  brand: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.text,
    letterSpacing: 0.2,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 1,
  },
  languageButton: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
});
