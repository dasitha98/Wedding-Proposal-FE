import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AuthStackParamList } from '../../../../app/navigation/types';
import { colors, spacing, typography } from '../../../../shared/theme';
import { AuthTextField } from '../components/AuthTextField';
import { GradientButton } from '../components/GradientButton';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { signUp } from '../state/authSlice';
import { useAppDispatch } from '../../../../app/store/hooks';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;

export function SignUpScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  // Dev-only prefill so Sign Up can be exercised with a single tap. Uses a different email
  // than the backend's seeded demo account (see Program.cs SeedDevDataAsync) since that one
  // already exists and would fail with EMAIL_IN_USE.
  const [firstName, setFirstName] = useState(__DEV__ ? 'New' : '');
  const [lastName, setLastName] = useState(__DEV__ ? 'User' : '');
  const [email, setEmail] = useState(__DEV__ ? 'newuser@wedproposal.app' : '');
  const [password, setPassword] = useState(__DEV__ ? 'Password123' : '');
  const [confirmPassword, setConfirmPassword] = useState(__DEV__ ? 'Password123' : '');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    setError(null);

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError(t('auth.signUp.errorFillFields'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.signUp.errorPasswordLength'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.signUp.errorPasswordMatch'));
      return;
    }

    setIsSubmitting(true);
    try {
      const trimmedEmail = email.trim();
      await dispatch(
        signUp({ firstName: firstName.trim(), lastName: lastName.trim(), email: trimmedEmail, password })
      ).unwrap();
      navigation.navigate('RegisterOtpVerification', { email: trimmedEmail });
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
            <Ionicons name="flame" size={40} color={colors.primary} />
            <Text style={styles.title}>{t('auth.signUp.title')}</Text>
            <Text style={styles.subtitle}>{t('auth.signUp.subtitle')}</Text>
          </View>

          <AuthTextField
            label={t('auth.signUp.firstNameLabel')}
            icon="person-outline"
            value={firstName}
            onChangeText={setFirstName}
            placeholder={t('auth.signUp.firstNamePlaceholder')}
            autoCapitalize="words"
          />

          <AuthTextField
            label={t('auth.signUp.lastNameLabel')}
            icon="person-outline"
            value={lastName}
            onChangeText={setLastName}
            placeholder={t('auth.signUp.lastNamePlaceholder')}
            autoCapitalize="words"
          />

          <AuthTextField
            label={t('auth.signUp.emailLabel')}
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.signUp.emailPlaceholder')}
            keyboardType="email-address"
          />

          <AuthTextField
            label={t('auth.signUp.passwordLabel')}
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            placeholder={t('auth.signUp.passwordPlaceholder')}
            secure
          />
          <PasswordStrengthMeter password={password} />

          <AuthTextField
            label={t('auth.signUp.confirmPasswordLabel')}
            icon="lock-closed-outline"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('auth.signUp.confirmPasswordPlaceholder')}
            secure
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Text style={styles.terms}>{t('auth.signUp.terms')}</Text>

          <GradientButton label={t('auth.signUp.submit')} onPress={handleSignUp} isLoading={isSubmitting} />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>{t('auth.signUp.haveAccount')}</Text>
            <Text style={styles.footerLink} onPress={() => navigation.navigate('SignIn')}>
              {t('auth.signUp.signInLink')}
            </Text>
          </View>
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
  terms: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xxl,
  },
  footerText: {
    ...typography.body,
    color: colors.textMuted,
  },
  footerLink: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
  },
});
