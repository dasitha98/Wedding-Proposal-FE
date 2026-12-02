import type { MyProfileUpdateInput } from '../../domain/repositories/ProfileRepository';
import { useUpdateMyProfileMutation } from '../../data/api/profileApi';

export function useUpdateMyProfile(userId: string) {
  const [updateMyProfile, { isLoading }] = useUpdateMyProfileMutation();

  return {
    mutateAsync: (input: MyProfileUpdateInput) => updateMyProfile({ userId, input }).unwrap(),
    isPending: isLoading,
  };
}
