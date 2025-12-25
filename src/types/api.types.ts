/**
 * API Response Types
 * These types match the backend ResponseDataOutput structure
 */

export type ApiStatus = 'Success' | 'Failed';

export interface ResponseDataWhenError {
  data: any;
  errorMessage: string;
  errorAction: string;
}

export interface ResponseDataOutput<T> {
  status: ApiStatus;
  result: T | T[] | ResponseDataWhenError;
  statusCode: number;
  defaultMessage: string;
}

/**
 * User Role Type (matching backend)
 */
export type UserRole = 'user' | 'manager' | 'admin';

/**
 * User Profile Type
 */
export interface UserProfile {
  firstName?: string;
  lastName?: string;
  avatar?: string;
  bio?: string;
  nativeLanguage?: string;
  learningLevel?: string;
    phoneNumber?: string;
  dateOfBirth?: Date;
  interests?: string[];
  location?: string;
}

/**
 * User Type (matching backend User_Type)
 */
export interface User {
  _id?: string;
  email: string;
  password?: string;
  role?: UserRole | string;
  profile?: UserProfile;
  isActive?: boolean;
  lastLoginAt?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * Register Request Type
 */
export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

/**
 * Register Response Type (from backend User_RegisterOutput_Type)
 */
export interface RegisterResponse {
  message: string;
  status?: ApiStatus;
  user?: {
    email: string;
    role: UserRole | string;
    _id: string;
  };
}

/**
 * Login Request Type
 */
export interface LoginRequest {
  email: string;
  password: string;
  network_name?: string;
}

/**
 * Login Response Type (from backend getBaseUserData)
 */
export interface LoginResponse {
  status: ApiStatus;
  message: string;
  data: User;
}

/**
 * Refresh Token Response Type
 */
export interface RefreshTokenResponse {
  success: boolean;
  message?: string;
}

/**
 * Logout Response Type
 */
export interface LogoutResponse {
  message: string;
}

/**
 * Article Status Type
 */
export type ArticleStatus = 'draft' | 'published' | 'archived';

/**
 * Author Info Type
 */
export interface AuthorInfo {
  _id: string;
  firstName?: string;
  lastName?: string;
  email: string;
}

/**
 * Article Type
 */
export interface Article {
  _id?: string;
  title: string;
  content: string;
  excerpt?: string;
  authorId: string;
  author?: AuthorInfo; // Populated author info (firstName, lastName, email)
  status?: ArticleStatus;
  tags?: string[];
  categories?: string[];
  coverImage?: string;
  viewCount?: number;
  likeCount?: number;
  isFeatured?: boolean;
  publishedAt?: Date | string;
  metadata?: Record<string, any>;
  isActive?: boolean;
  isPublic?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * Create Article Request Type
 */
export interface CreateArticleRequest {
  title: string;
  content: string;
  excerpt?: string;
  status?: ArticleStatus;
  tags?: string[];
  categories?: string[];
  category?: string; // Single category (will be converted to categories array)
  coverImage?: string;
  isPublic?: boolean;
  metadata?: Record<string, any>;
}

/**
 * Update Article Request Type
 */
export interface UpdateArticleRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  status?: ArticleStatus;
  tags?: string[];
  categories?: string[];
  category?: string; // Single category (will be converted to categories array)
  coverImage?: string;
  isPublic?: boolean;
  metadata?: Record<string, any>;
  isFeatured?: boolean;
  isActive?: boolean;
  publishedAt?: Date | string;
}

/**
 * Query Articles Request Type
 */
export interface QueryArticlesRequest {
  page?: number;
  limit?: number;
  status?: ArticleStatus;
  authorId?: string;
  tags?: string;
  search?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'publishedAt' | 'viewCount';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Article List Response Type
 */
export interface ArticleListResponse {
  articles: Article[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}