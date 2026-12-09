import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { AccountScreen } from '../../features/auth';
import { DiscoverScreen } from '../../features/discover';
import { MessagesScreen, useConversations } from '../../features/messages';
import { useProfileGate } from '../../features/profile';
import { RequestsScreen, useReceivedRequests } from '../../features/requests';
import { SavedScreen } from '../../features/saved';
import { NotificationBell } from '../../features/notifications';
import { AppHeader } from '../../shared/components';
import { colors } from '../../shared/theme';

export type MainTabParamList = {
  Discover: undefined;
  Requests: undefined;
  Messages: undefined;
  Saved: undefined;
  Account: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const ICONS: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
  Discover: 'compass',
  Requests: 'heart',
  Messages: 'chatbubble-ellipses',
  Saved: 'bookmark',
  Account: 'person-circle',
};

function toBadge(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count > 9 ? '9+' : String(count);
}

function tabIconName(routeName: keyof MainTabParamList, focused: boolean): keyof typeof Ionicons.glyphMap {
  const base = ICONS[routeName];
  return focused ? base : (`${base}-outline` as keyof typeof Ionicons.glyphMap);
}

type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;

export function MainTabNavigator() {
  const { t } = useTranslation();
  const navigation = useNavigation<MainTabNavigationProp>();
  const { requireProfile } = useProfileGate();
  const { requests: receivedRequests } = useReceivedRequests();
  const { conversations } = useConversations();

  const pendingRequestCount = receivedRequests.filter((request) => request.status === 'pending').length;
  const unreadMessageCount = conversations.reduce((sum, conversation) => sum + conversation.unreadCount, 0);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        header: ({ options }) => (
          <AppHeader
            title={typeof options.title === 'string' ? options.title : undefined}
            rightAccessory={<NotificationBell />}
          />
        ),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={tabIconName(route.name, focused)} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} options={{ headerShown: false, title: t('nav.discover') }} />
      <Tab.Screen
        name="Requests"
        component={RequestsScreen}
        options={{ title: t('nav.requests'), tabBarBadge: toBadge(pendingRequestCount) }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            requireProfile(() => navigation.navigate('Requests'));
          },
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesScreen}
        options={{ title: t('nav.messages'), tabBarBadge: toBadge(unreadMessageCount) }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            requireProfile(() => navigation.navigate('Messages'));
          },
        }}
      />
      <Tab.Screen
        name="Saved"
        component={SavedScreen}
        options={{ title: t('nav.saved') }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            requireProfile(() => navigation.navigate('Saved'));
          },
        }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ title: t('nav.account') }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            requireProfile(() => navigation.navigate('Account'));
          },
        }}
      />
    </Tab.Navigator>
  );
}
