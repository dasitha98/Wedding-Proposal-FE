import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { LanguageSelector } from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { useMyProfile } from '../../../profile/presentation/hooks/useMyProfile';
import { GradientButton } from '../components/GradientButton';
import { PaymentPlansModal } from '../components/PaymentPlansModal';
import { signOut } from '../state/authSlice';
import { useAppDispatch, useAppSelector } from '../../../../app/store/hooks';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function AccountScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const fallbackName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const { profile } = useMyProfile(user?.id ?? '', fallbackName);
  const [isLanguageSelectorVisible, setLanguageSelectorVisible] = useState(false);
  const [isPaymentPlansVisible, setPaymentPlansVisible] = useState(false);

  const handleSignOut = () => {
    dispatch(signOut());
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={28} color={colors.primaryDark} />
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name}>
            {user ? `${user.firstName} ${user.lastName}`.trim() : t('auth.account.guestName')}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.menu}>
        <MenuRow
          icon="person-circle-outline"
          label={t('auth.account.editAccount')}
          onPress={() => navigation.navigate('EditAccount')}
        />
        <MenuRow
          icon="create-outline"
          label={t('auth.account.editProfile')}
          onPress={() => navigation.navigate('EditProfile')}
        />
        <MenuRow
          icon="key-outline"
          label={t('auth.account.changePassword')}
          onPress={() => navigation.navigate('ChangePassword')}
        />
        <MenuRow
          icon="language-outline"
          label={t('auth.account.language')}
          onPress={() => setLanguageSelectorVisible(true)}
        />
        <MenuRow
          icon="star-outline"
          label={t('auth.account.upgradeToGold')}
          onPress={() => setPaymentPlansVisible(true)}
        />
        <MenuRow
          icon="ban-outline"
          label={t('auth.account.blockedProfiles')}
          onPress={() => navigation.navigate('BlockedProfiles')}
        />
        <MenuRow
          icon="trash-outline"
          label={t('auth.account.deleteAccount')}
          danger
          onPress={() => navigation.navigate('DeleteAccount')}
        />
      </View>

      <View style={styles.signOutContainer}>
        <GradientButton
          label={t('auth.account.signOut')}
          icon="log-out-outline"
          variant="outline"
          onPress={handleSignOut}
        />
      </View>

      <LanguageSelector visible={isLanguageSelectorVisible} onClose={() => setLanguageSelectorVisible(false)} />
      <PaymentPlansModal
        visible={isPaymentPlansVisible}
        country={profile?.residency.country}
        onClose={() => setPaymentPlansVisible(false)}
      />
    </SafeAreaView>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.menuRow} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.text} />
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={styles.menuChevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
  },
  name: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.text,
  },
  email: {
    ...typography.body,
    color: colors.textMuted,
  },
  menu: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  menuLabelDanger: {
    color: colors.danger,
  },
  menuChevron: {
    marginLeft: 'auto',
  },
  signOutContainer: {
    marginTop: 'auto',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
});
