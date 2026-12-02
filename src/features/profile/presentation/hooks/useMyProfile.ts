import { useGetMyProfileQuery } from '../../data/api/profileApi';

export function useMyProfile(userId: string, fallbackName: string) {
  const query = useGetMyProfileQuery({ userId, fallbackName }, { skip: !userId });

  return {
    profile: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
