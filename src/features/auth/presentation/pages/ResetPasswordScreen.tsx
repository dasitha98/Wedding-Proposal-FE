import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CommonActions, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AuthStackParamList } from '../../../../app/navigation/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { AuthTextField } from '../components/AuthTextField';
import { GradientButton } from '../components/GradientButton';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { authRepository } from '../state/authSlice';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ResetPassword'>;
type ResetRouteProp = RouteProp<AuthStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { params } = useRoute<ResetRouteProp>();
  const { resetToken } = params;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (password.length < 6) {
      setError(t('auth.resetPassword.errorPasswordLength'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.resetPassword.errorPasswordMatch'));
      return;
    }

    setIsSubmitting(true);
    try {
      await authRepository.resetPassword(resetToken, password);
      Alert.alert(t('auth.resetPassword.successTitle'), t('auth.resetPassword.successMessage'), [
        {
          text: t('auth.resetPassword.successButton'),
          onPress: () =>
            navigation.dispatch(
              CommonActions.reset({ index: 0, routes: [{ name: 'SignIn' }] })
            ),
        },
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
          <View style={styles.brand}>
            <Ionicons name="lock-open-outline" size={40} color={colors.primary} />
            <Text style={styles.title}>{t('auth.resetPassword.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.resetPassword.subtitle')}</Text>
          </View>

          <AuthTextField
            label={t('auth.resetPassword.newPasswordLabel')}
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            placeholder={t('auth.resetPassword.newPasswordPlaceholder')}
            secure
          />
          <PasswordStrengthMeter password={password} />

          <AuthTextField
            label={t('auth.resetPassword.confirmPasswordLabel')}
            icon="lock-closed-outline"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('auth.resetPassword.confirmPasswordPlaceholder')}
            secure
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <GradientButton label={t('auth.resetPassword.submit')} onPress={handleSubmit} isLoading={isSubmitting} />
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
  brand: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    gap: spacing.xs,
  },
  title: {
    ...typography.h1,
    fontSize: 24,
    color: colors.text,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
  },
});
