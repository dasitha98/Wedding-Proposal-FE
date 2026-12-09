import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { hasApiErrorCode } from '../../../../core/api/apiClient';
import { useSubscriptionPrompt } from '../../../subscription';
import { ActionSheet, EmptyState } from '../../../../shared/components';
import { colors, spacing, typography } from '../../../../shared/theme';
import { BlockDialog, ReportModal } from '../../../safety';
import type { Message } from '../../domain/entities/Message';
import { ChatComposer } from '../components/ChatComposer';
import { MessageBubble } from '../components/MessageBubble';
import { useConversation } from '../hooks/useConversation';
import { useSendMessage } from '../hooks/useSendMessage';

type ChatScreenRouteProp = RouteProp<RootStackParamList, 'Chat'>;
type ChatScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function ChatScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<ChatScreenNavigationProp>();
  const { params } = useRoute<ChatScreenRouteProp>();
  const { profileId, profileName, profilePhoto } = params;

  const conversation = useConversation(profileId);
  const { messages, isLoading, isError, error, refetch } = conversation;
  const sendMessageMutation = useSendMessage(profileId);
  const { promptSubscription } = useSubscriptionPrompt();
  const isSubscriptionRequired = isError && hasApiErrorCode(error, 'SUBSCRIPTION_REQUIRED');
  const listRef = useRef<FlatList<Message>>(null);

  const [isMenuVisible, setMenuVisible] = useState(false);
  const [isBlockVisible, setBlockVisible] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ messageId?: string } | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // Scroll to the bottom only when a newer message arrives — not when older history is
  // prepended above (that would yank the user away from what they scrolled up to read).
  const newestId = messages[messages.length - 1]?.id;
  useEffect(() => {
    if (newestId) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }, [newestId]);

  const handleSend = async (text: string) => {
    setSendError(null);
    try {
      await sendMessageMutation.mutateAsync(text);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Your message could not be sent.');
    }
  };

  const statusLabel = conversation.isOtherPartyOnline ? 'Online now' : conversation.otherPartyLastActiveLabel;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <LinearGradient
        colors={colors.gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={26} color={colors.onPrimary} />
        </Pressable>

        <View>
          {profilePhoto ? (
            <Image source={{ uri: profilePhoto }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons name="person" size={18} color={colors.onPrimary} />
            </View>
          )}
          {conversation.isOtherPartyOnline && <View style={styles.onlineDot} accessibilityLabel="Online" />}
        </View>

        <View style={styles.headerText}>
          <Text style={styles.headerName} numberOfLines={1}>
            {profileName}
          </Text>
          {!!statusLabel && <Text style={styles.headerStatus}>{statusLabel}</Text>}
        </View>

        <Pressable
          onPress={() => setMenuVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Conversation options"
          hitSlop={8}
        >
          <Ionicons name="ellipsis-vertical" size={22} color={colors.onPrimary} />
        </Pressable>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {isLoading ? (
          <View style={styles.centeredState}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : isSubscriptionRequired ? (
          <EmptyState
            icon="lock-closed"
            title={t('messagesList.lockedTitle')}
            subtitle={t('messagesList.lockedSubtitle', { name: profileName })}
            actionLabel={t('subscription.promo.subscribeNow')}
            onAction={() => promptSubscription('messaging')}
          />
        ) : isError ? (
          <EmptyState
            icon="alert-circle"
            title="Conversation unavailable"
            subtitle={error instanceof Error ? error.message : 'Please try again.'}
            actionLabel="Try again"
            onAction={refetch}
          />
        ) : messages.length === 0 ? (
          <EmptyState
            icon="chatbubble-ellipses"
            title="Say hello!"
            subtitle={`Break the ice and send ${profileName} your first message.`}
          />
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(message) => message.id}
            contentContainerStyle={styles.messageList}
            ListHeaderComponent={
              conversation.hasMore ? (
                <Pressable
                  onPress={conversation.loadOlder}
                  style={styles.loadOlder}
                  accessibilityRole="button"
                  disabled={conversation.isLoadingOlder}
                >
                  {conversation.isLoadingOlder ? (
                    <ActivityIndicator color={colors.primaryDark} />
                  ) : (
                    <Text style={styles.loadOlderLabel}>
                      {conversation.loadOlderError ? 'Couldn’t load — tap to retry' : 'Load earlier messages'}
                    </Text>
                  )}
                </Pressable>
              ) : null
            }
            renderItem={({ item }) => (
              <MessageBubble message={item} onLongPress={(message) => setReportTarget({ messageId: message.id })} />
            )}
            showsVerticalScrollIndicator={false}
          />
        )}

        {sendError && <Text style={styles.sendError}>{sendError}</Text>}

        {!isSubscriptionRequired && <ChatComposer isSending={sendMessageMutation.isPending} onSend={handleSend} />}
      </KeyboardAvoidingView>

      <ActionSheet
        visible={isMenuVisible}
        onClose={() => setMenuVisible(false)}
        items={[
          {
            key: 'profile',
            icon: 'person-circle-outline',
            label: 'View profile',
            onPress: () => navigation.navigate('Profile', { profileId }),
          },
          { key: 'report', icon: 'flag-outline', label: 'Report', onPress: () => setReportTarget({}) },
          {
            key: 'block',
            icon: 'ban-outline',
            label: `Block ${profileName}`,
            danger: true,
            onPress: () => setBlockVisible(true),
          },
        ]}
      />

      <ReportModal
        visible={!!reportTarget}
        profileId={profileId}
        profileName={profileName}
        messageId={reportTarget?.messageId}
        onClose={() => setReportTarget(null)}
        onReported={(blocked) => {
          // The conversation is closed once they're blocked — leave it.
          if (blocked) {
            setReportTarget(null);
            navigation.goBack();
          }
        }}
      />

      <BlockDialog
        visible={isBlockVisible}
        profileId={profileId}
        profileName={profileName}
        isBlocked={false}
        onClose={() => setBlockVisible(false)}
        onChanged={() => navigation.goBack()}
      />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  avatarPlaceholder: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    // Palette is gold/white/black only; the dark gold dot with a white ring reads on the gold header.
    backgroundColor: colors.primaryDark,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  headerText: {
    flex: 1,
  },
  headerName: {
    ...typography.bodyStrong,
    fontSize: 17,
    color: colors.onPrimary,
  },
  headerStatus: {
    ...typography.caption,
    color: colors.onPrimary,
    opacity: 0.85,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadOlder: {
    alignSelf: 'center',
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  loadOlderLabel: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  sendError: {
    ...typography.caption,
    color: colors.danger,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  messageList: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
});
