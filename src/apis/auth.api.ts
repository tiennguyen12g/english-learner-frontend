import { apiClient } from './client';
import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  LogoutResponse,
  ResponseDataOutput,
} from '@/types/api.types';

/**
 * Authentication API
 * All endpoints are prefixed with /api/v1/auth
 */

const AUTH_BASE_PATH = '/api/v1/auth';

/**
 * Register a new user
 * POST /api/v1/auth/register
 * 
 * @param data - Registration data (email, password, firstName?, lastName?)
 * @returns Promise with registration response wrapped in ResponseDataOutput
 */
export const registerUser = async (
  data: RegisterRequest
): Promise<ResponseDataOutput<RegisterResponse>> => {
  const response = await apiClient.post<ResponseDataOutput<RegisterResponse>>(
    `${AUTH_BASE_PATH}/register`,
    data
  );
  return response.data;
};

/**
 * Login user
 * POST /api/v1/auth/login
 * 
 * Note: The backend sets httpOnly cookies (access_token, refresh_token) on successful login
 * The response contains user data
 * 
 * @param data - Login data (email, password, network_name?)
 * @returns Promise with login response containing user data
 */
export const loginUser = async (
  data: LoginRequest
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(
    `${AUTH_BASE_PATH}/login`,
    data
  );
  return response.data;
};

/**
 * Refresh access token
 * POST /api/v1/auth/refresh-token
 * 
 * Note: Uses refresh_token from httpOnly cookie
 * Backend sets new access_token and refresh_token cookies on success
 * 
 * @returns Promise with refresh token response
 */
export const refreshToken = async (): Promise<RefreshTokenResponse> => {
  const response = await apiClient.post<RefreshTokenResponse>(
    `${AUTH_BASE_PATH}/refresh-token`
  );
  return response.data;
};

/**
 * Logout user
 * GET /api/v1/auth/logout
 * 
 * Note: Requires authentication (JWT in cookie)
 * Backend clears access_token and refresh_token cookies
 * 
 * @returns Promise with logout response
 */
export const logoutUser = async (): Promise<LogoutResponse> => {
  const response = await apiClient.get<LogoutResponse>(
    `${AUTH_BASE_PATH}/logout`
  );
  return response.data;
};

/**
 * Auth API object with all auth-related functions
 * Can be used as: AuthAPI.registerUser(...) or imported individually
 */
export const AuthAPI = {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
};

export default AuthAPI;
