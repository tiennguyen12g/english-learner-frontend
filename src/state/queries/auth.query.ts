import { useMutation } from '@tanstack/react-query';
import { loginUser, registerUser, logoutUser } from '@apis/auth.api';
import type { LoginRequest, RegisterRequest } from '@/types/api.types';

/**
 * React Query hooks for authentication
 */

/**
 * Login mutation hook
 * @returns Mutation object for login
 */
export const useLoginMutation = () => {
  return useMutation({
    mutationFn: (data: LoginRequest) => loginUser(data),
  });
};

/**
 * Register mutation hook
 * @returns Mutation object for registration
 */
export const useRegisterMutation = () => {
  return useMutation({
    mutationFn: (data: RegisterRequest) => registerUser(data),
  });
};

/**
 * Logout mutation hook
 * @returns Mutation object for logout
 */
export const useLogoutMutation = () => {
  return useMutation({
    mutationFn: () => logoutUser(),
  });
};
