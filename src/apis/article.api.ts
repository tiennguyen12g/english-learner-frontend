import { apiClient } from './client';
import type {
  Article,
  CreateArticleRequest,
  UpdateArticleRequest,
  QueryArticlesRequest,
  ArticleListResponse,
  ResponseDataOutput,
} from '@/types/api.types';

/**
 * Article API
 * All endpoints are prefixed with /api/v1/articles
 */

const ARTICLE_BASE_PATH = '/api/v1/articles';

/**
 * Create a new article
 * POST /api/v1/articles
 * 
 * @param data - Article data (title, content, excerpt?, status?, tags?, etc.)
 * @returns Promise with article response wrapped in ResponseDataOutput
 */
export const createArticle = async (
  data: CreateArticleRequest
): Promise<ResponseDataOutput<Article>> => {
  const response = await apiClient.post<ResponseDataOutput<Article>>(
    ARTICLE_BASE_PATH,
    data
  );
  return response.data;
};

/**
 * Get article by ID
 * GET /api/v1/articles/:id
 * 
 * @param id - Article ID
 * @returns Promise with article response wrapped in ResponseDataOutput
 */
export const getArticle = async (
  id: string
): Promise<ResponseDataOutput<Article>> => {
  const response = await apiClient.get<ResponseDataOutput<Article>>(
    `${ARTICLE_BASE_PATH}/${id}`
  );
  return response.data;
};

/**
 * Get article by ID (alias for getArticle)
 * GET /api/v1/articles/:id
 * 
 * @param id - Article ID
 * @returns Promise with article response wrapped in ResponseDataOutput
 */
export const getArticleById = getArticle;

/**
 * Get articles with pagination and filters
 * GET /api/v1/articles
 * 
 * @param query - Query parameters (page, limit, status, authorId, tags, search, etc.)
 * @returns Promise with article list response wrapped in ResponseDataOutput
 */
export const getArticles = async (
  query?: QueryArticlesRequest
): Promise<ResponseDataOutput<ArticleListResponse>> => {
  const response = await apiClient.get<ResponseDataOutput<ArticleListResponse>>(
    ARTICLE_BASE_PATH,
    { params: query }
  );
  return response.data;
};

/**
 * Update article
 * PUT /api/v1/articles/:id
 * 
 * @param id - Article ID
 * @param data - Updated article data
 * @returns Promise with article response wrapped in ResponseDataOutput
 */
export const updateArticle = async (
  id: string,
  data: UpdateArticleRequest
): Promise<ResponseDataOutput<Article>> => {
  const response = await apiClient.put<ResponseDataOutput<Article>>(
    `${ARTICLE_BASE_PATH}/${id}`,
    data
  );
  return response.data;
};

/**
 * Delete article
 * DELETE /api/v1/articles/:id
 * 
 * @param id - Article ID
 * @returns Promise with delete response wrapped in ResponseDataOutput
 */
export const deleteArticle = async (
  id: string
): Promise<ResponseDataOutput<{ success: boolean; message: string }>> => {
  const response = await apiClient.delete<ResponseDataOutput<{ success: boolean; message: string }>>(
    `${ARTICLE_BASE_PATH}/${id}`
  );
  return response.data;
};

/**
 * Like article
 * POST /api/v1/articles/:id/like
 * 
 * @param id - Article ID
 * @returns Promise with like response wrapped in ResponseDataOutput
 */
export const likeArticle = async (
  id: string
): Promise<ResponseDataOutput<{ success: boolean; message: string }>> => {
  const response = await apiClient.post<ResponseDataOutput<{ success: boolean; message: string }>>(
    `${ARTICLE_BASE_PATH}/${id}/like`
  );
  return response.data;
};

/**
 * Article API object with all article-related functions
 * Can be used as: ArticleAPI.createArticle(...) or imported individually
 */
export const ArticleAPI = {
  createArticle,
  getArticle,
  getArticleById,
  getArticles,
  updateArticle,
  deleteArticle,
  likeArticle,
};

export default ArticleAPI;
