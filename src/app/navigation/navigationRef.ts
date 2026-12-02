import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootStackParamList } from './types';

/**
 * Lets code outside the navigator's screen tree (e.g. the auth/profile gate
 * providers, which sit above RootNavigator) trigger navigation, per the
 * React Navigation pattern for navigating without the `navigation` prop.
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
