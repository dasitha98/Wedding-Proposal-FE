import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { AuthTextField } from '../components/AuthTextField';
import { GradientButton } from '../components/GradientButton';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { changePassword } from '../state/authSlice';
import { useAppDispatch } from '../../../../app/store/hooks';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ChangePassword'>;

export function ChangePasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (newPassword.length < 8) {
      setError(t('auth.changePassword.errorPasswordLength'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('auth.changePassword.errorPasswordMatch'));
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(changePassword({ currentPassword, newPassword })).unwrap();
      Alert.alert(t('auth.changePassword.successTitle'), t('auth.changePassword.successMessage'), [
        { text: t('common.ok'), onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <AuthTextField
            label={t('auth.changePassword.currentPasswordLabel')}
            icon="lock-closed-outline"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder={t('auth.changePassword.currentPasswordPlaceholder')}
            secure
          />

          <AuthTextField
            label={t('auth.changePassword.newPasswordLabel')}
            icon="lock-closed-outline"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder={t('auth.changePassword.newPasswordPlaceholder')}
            secure
          />
          <PasswordStrengthMeter password={newPassword} />

          <AuthTextField
            label={t('auth.changePassword.confirmPasswordLabel')}
            icon="lock-closed-outline"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('auth.changePassword.confirmPasswordPlaceholder')}
            secure
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <GradientButton label={t('auth.changePassword.submit')} onPress={handleSubmit} isLoading={isSubmitting} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.xl2,
    paddingBottom: spacing.giant,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
});
