import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';

import { setLanguage } from '../i18n/languageSlice';
import { LANGUAGES } from '../i18n/languages';
import { useAppDispatch, useAppSelector } from '../../app/store/hooks';
import { colors, radii, spacing, typography } from '../theme';

interface LanguageSelectorProps {
  visible: boolean;
  onClose: () => void;
}

/** Modal for picking the app's display language — reachable from the header globe icon and Account. */
export function LanguageSelector({ visible, onClose }: LanguageSelectorProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const language = useAppSelector((state) => state.language.language);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={40} tint="dark" style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />

        <View style={styles.card}>
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Pressable>

          <View style={styles.iconBadge}>
            <Ionicons name="language" size={26} color={colors.primaryDark} />
          </View>

          <Text style={styles.title}>{t('language.title')}</Text>
          <Text style={styles.subtitle}>{t('language.subtitle')}</Text>

          <View style={styles.list}>
            {LANGUAGES.map((option) => {
              const isSelected = option.code === language;
              return (
                <Pressable
                  key={option.code}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => {
                    dispatch(setLanguage(option.code));
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={styles.rowText}>
                    <Text style={[styles.nativeName, isSelected && styles.nativeNameSelected]}>
                      {option.nativeName}
                    </Text>
                    {option.nativeName !== option.englishName && (
                      <Text style={[styles.englishName, isSelected && styles.englishNameSelected]}>
                        {option.englishName}
                      </Text>
                    )}
                  </View>
                  {isSelected && <Ionicons name="checkmark-circle" size={22} color={colors.onPrimary} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl2,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl2,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  list: {
    width: '100%',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  rowSelected: {
    backgroundColor: colors.primary,
  },
  rowText: {
    gap: 2,
  },
  nativeName: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  nativeNameSelected: {
    color: colors.onPrimary,
  },
  englishName: {
    ...typography.caption,
    color: colors.textMuted,
  },
  englishNameSelected: {
    color: colors.onPrimary,
    opacity: 0.75,
  },
});
