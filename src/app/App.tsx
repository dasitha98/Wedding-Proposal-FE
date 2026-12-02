import { StatusBar } from 'expo-status-bar';

import { AuthGateProvider } from '../features/auth';
import { ProfileGateProvider } from '../features/profile';
import { RootNavigator } from './navigation/RootNavigator';
import { AppProviders } from './providers/AppProviders';

export default function App() {
  return (
    <AppProviders>
      <AuthGateProvider>
        <ProfileGateProvider>
          <RootNavigator />
        </ProfileGateProvider>
      </AuthGateProvider>
      <StatusBar style="dark" />
    </AppProviders>
  );
}
