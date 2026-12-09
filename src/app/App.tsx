import { StatusBar } from 'expo-status-bar';

import { AuthGateProvider } from '../features/auth';
import { ProfileGateProvider } from '../features/profile';
import { SubscriptionPromptProvider } from '../features/subscription';
import { RootNavigator } from './navigation/RootNavigator';
import { AppProviders } from './providers/AppProviders';

export default function App() {
  return (
    <AppProviders>
      <AuthGateProvider>
        <ProfileGateProvider>
          <SubscriptionPromptProvider>
            <RootNavigator />
          </SubscriptionPromptProvider>
        </ProfileGateProvider>
      </AuthGateProvider>
      <StatusBar style="dark" />
    </AppProviders>
  );
}
