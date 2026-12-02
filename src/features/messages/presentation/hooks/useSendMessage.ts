import { useSendMessageMutation } from '../../data/api/messagesApi';

export function useSendMessage(profileId: string) {
  const [sendMessage, { isLoading }] = useSendMessageMutation();

  return {
    mutate: (text: string) => void sendMessage({ profileId, text }),
    mutateAsync: (text: string) => sendMessage({ profileId, text }).unwrap(),
    isPending: isLoading,
  };
}
