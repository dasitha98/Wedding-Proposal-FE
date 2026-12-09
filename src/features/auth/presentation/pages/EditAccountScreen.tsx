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
import { updateAccount } from '../state/authSlice';
import { useAppDispatch, useAppSelector } from '../../../../app/store/hooks';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditAccount'>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EditAccountScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  // The server asks for the current password before moving the account to a new address.
  const emailChanged = email.trim().toLowerCase() !== (user?.email ?? '').toLowerCase();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!firstName.trim() || !lastName.trim()) {
      setError(t('auth.editAccount.errorNameRequired'));
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError(t('auth.editAccount.errorEmailInvalid'));
      return;
    }
    if (emailChanged && !currentPassword) {
      setError(t('auth.editAccount.errorPasswordRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(
        updateAccount({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          ...(emailChanged ? { currentPassword } : {}),
        })
      ).unwrap();
      Alert.alert(t('auth.editAccount.successTitle'), t('auth.editAccount.successMessage'), [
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
            label={t('auth.editAccount.firstNameLabel')}
            icon="person-outline"
            value={firstName}
            onChangeText={setFirstName}
            placeholder={t('auth.editAccount.firstNamePlaceholder')}
          />

          <AuthTextField
            label={t('auth.editAccount.lastNameLabel')}
            icon="person-outline"
            value={lastName}
            onChangeText={setLastName}
            placeholder={t('auth.editAccount.lastNamePlaceholder')}
          />

          <AuthTextField
            label={t('auth.editAccount.emailLabel')}
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.editAccount.emailPlaceholder')}
            keyboardType="email-address"
          />

          {emailChanged && (
            <AuthTextField
              label={t('auth.changePassword.currentPasswordLabel')}
              icon="lock-closed-outline"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder={t('auth.changePassword.currentPasswordPlaceholder')}
              secure
            />
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}

          <GradientButton label={t('auth.editAccount.submit')} onPress={handleSubmit} isLoading={isSubmitting} />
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
