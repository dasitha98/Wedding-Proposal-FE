export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
  OtpVerification: { email: string };
  ResetPassword: { email: string; resetToken: string };
  RegisterOtpVerification: { email: string };
};

export type RootStackParamList = AuthStackParamList & {
  Splash: undefined;
  Discover: undefined;
  Main: undefined;
  Profile: { profileId: string; profileIds?: string[] };
  Chat: { profileId: string; profileName: string; profilePhoto?: string };
  ChangePassword: undefined;
  EditAccount: undefined;
  EditProfile: { onboarding?: boolean } | undefined;
  BlockedProfiles: undefined;
  DeleteAccount: undefined;
  Notifications: undefined;
};
