import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateUserProfile, type UpdateProfileRequest } from '@apis/user.api';
import type { ResponseDataOutput } from '@/types/api.types';

/**
 * React Query hooks for user operations
 */

/**
 * Update user profile mutation hook
 * @returns Mutation object for profile update
 */
export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => updateUserProfile(data),
    onSuccess: () => {
      // Optionally invalidate user-related queries here if you have them
      // queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};
