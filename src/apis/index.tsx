/**
 * APIs Index
 * Central export point for all API functions
 * 
 * Usage:
 * import { AuthAPI } from '@apis';
 * // or
 * import { registerUser, loginUser } from '@apis';
 */

// Export axios client instance
export { apiClient, default as api } from './client';

// Export Auth API functions
export { AuthAPI, registerUser, loginUser, refreshToken, logoutUser } from './auth.api';

// Export User API functions
export { UserAPI, updateUserProfile, changeUserPassword } from './user.api';
export type { UpdateProfileRequest, UpdateProfileResponse, ChangePasswordRequest, ChangePasswordResponse } from './user.api';

// Export Article API functions
export { ArticleAPI, getArticles, getArticleById, createArticle, updateArticle, deleteArticle } from './article.api';
export type { Article, GetArticlesRequest, GetArticlesResponse, CreateArticleRequest } from './article.api';

// Re-export API types for convenience
export type {
  ApiStatus,
  ResponseDataOutput,
  ResponseDataWhenError,
  User,
  UserRole,
  UserProfile,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  LogoutResponse,
} from '@/types/api.types';
