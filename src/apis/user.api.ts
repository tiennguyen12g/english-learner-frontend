import { apiClient } from './client';
import type { ResponseDataOutput, User, UserProfile } from '@/types/api.types';

/**
 * User API
 * All endpoints are prefixed with /api/v1/user
 */

const USER_BASE_PATH = '/api/v1/user';

/**
 * Update user profile
 * PATCH /api/v1/user/profile
 * 
 * @param data - Profile update data (firstName, lastName, bio, etc.)
 * @returns Promise with updated user data wrapped in ResponseDataOutput
 */
export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatar?: string;
  nativeLanguage?: string;
  learningLevel?: string;
  phoneNumber?: string;
  dateOfBirth?: Date;
  interests?: string[];
  location?: string;
}

export interface UpdateProfileResponse {
  status: 'Success' | 'Failed';
  result?: User;
  message?: string;
}

export const updateUserProfile = async (
  data: UpdateProfileRequest
): Promise<ResponseDataOutput<UpdateProfileResponse>> => {
  const response = await apiClient.patch<ResponseDataOutput<UpdateProfileResponse>>(
    `${USER_BASE_PATH}/profile`,
    data
  );
  return response.data;
};

/**
 * Change user password
 * PATCH /api/v1/user/password
 * 
 * @param data - Password change data (currentPassword, newPassword)
 * @returns Promise with change password response wrapped in ResponseDataOutput
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  status: string;
  message: string;
}

export const changeUserPassword = async (
  data: ChangePasswordRequest
): Promise<ResponseDataOutput<ChangePasswordResponse>> => {
  const response = await apiClient.patch<ResponseDataOutput<ChangePasswordResponse>>(
    `${USER_BASE_PATH}/password`,
    data
  );
  return response.data;
};

/**
 * User API object with all user-related functions
 */
export const UserAPI = {
  updateUserProfile,
  changeUserPassword,
};

export default UserAPI;
