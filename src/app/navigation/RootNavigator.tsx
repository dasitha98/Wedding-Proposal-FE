import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import {
  ChangePasswordScreen,
  DeleteAccountScreen,
  EditAccountScreen,
  ForgotPasswordScreen,
  OtpVerificationScreen,
  RegisterOtpVerificationScreen,
  ResetPasswordScreen,
  SignInScreen,
  SignUpScreen,
} from '../../features/auth';
import { DiscoverScreen } from '../../features/discover';
import { ChatScreen } from '../../features/messages';
import { NotificationsScreen } from '../../features/notifications';
import { EditProfileScreen, ProfileScreen } from '../../features/profile';
import { BlockedProfilesScreen } from '../../features/safety';
import { AppHeader } from '../../shared/components';
import { useAppSelector } from '../store/hooks';
import { MainTabNavigator } from './MainTabNavigator';
import { SplashScreen } from '../pages/SplashScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const status = useAppSelector((state) => state.auth.status);
  const justSignedUp = useAppSelector((state) => state.auth.justSignedUp);
  const { t } = useTranslation();

  return (
    // Remounts whenever auth status changes, so the navigator always starts fresh at the
    // first screen for that status instead of carrying over stale route/back-stack state
    // from before (e.g. still pointing at "Account" right after signing out).
    <Stack.Navigator
      key={status}
      screenOptions={{
        headerShown: true,
        header: ({ navigation, options, back }) => (
          <AppHeader
            title={typeof options.title === 'string' ? options.title : undefined}
            showBack={Boolean(back) && options.headerBackVisible !== false}
            onBack={navigation.goBack}
          />
        ),
      }}
    >
      {status === 'checking' && (
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      )}

      {status === 'signedOut' && (
        <>
          {/* Guests land on Discover so they can browse profile cards and open individual
              profiles without an account; the account tab still prompts sign in / sign up,
              and sending a request or messaging on the Profile screen does too. */}
          <Stack.Screen name="Discover" component={DiscoverScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen
            name="RegisterOtpVerification"
            component={RegisterOtpVerificationScreen}
            options={{ title: t('nav.verifyCode') }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ title: t('nav.forgotPassword') }}
          />
          <Stack.Screen
            name="OtpVerification"
            component={OtpVerificationScreen}
            options={{ title: t('nav.verifyCode') }}
          />
          <Stack.Screen
            name="ResetPassword"
            component={ResetPasswordScreen}
            options={{ title: t('nav.resetPassword'), headerBackVisible: false }}
          />
        </>
      )}

      {status === 'signedIn' && (
        <>
          {/* Whichever of these two is declared first becomes the landing screen for this
              stack — a fresh signup lands on the onboarding profile form instead of Discover. */}
          {justSignedUp ? (
            <Stack.Screen
              name="EditProfile"
              component={EditProfileScreen}
              initialParams={{ onboarding: true }}
              options={{ title: t('nav.editProfile') }}
            />
          ) : (
            <Stack.Screen name="Main" component={MainTabNavigator} options={{ headerShown: false }} />
          )}
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
            options={{ title: t('nav.changePassword') }}
          />
          <Stack.Screen name="EditAccount" component={EditAccountScreen} options={{ title: t('nav.editAccount') }} />
          <Stack.Screen
            name="BlockedProfiles"
            component={BlockedProfilesScreen}
            options={{ title: t('nav.blockedProfiles') }}
          />
          <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} options={{ title: t('nav.deleteAccount') }} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: t('nav.notifications') }} />
          {justSignedUp && <Stack.Screen name="Main" component={MainTabNavigator} options={{ headerShown: false }} />}
          {!justSignedUp && (
            <Stack.Screen
              name="EditProfile"
              component={EditProfileScreen}
              options={{ title: t('nav.editProfile') }}
            />
          )}
        </>
      )}
    </Stack.Navigator>
  );
}
