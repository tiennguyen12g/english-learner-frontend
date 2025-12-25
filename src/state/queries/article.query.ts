import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createArticle,
  getArticle,
  getArticles,
  updateArticle,
  deleteArticle,
  likeArticle,
} from '@/apis/article.api';
import type {
  Article,
  CreateArticleRequest,
  UpdateArticleRequest,
  QueryArticlesRequest,
} from '@/types/api.types';

/**
 * React Query keys for articles
 */
export const articleKeys = {
  all: ['articles'] as const,
  lists: () => [...articleKeys.all, 'list'] as const,
  list: (query?: QueryArticlesRequest) => [...articleKeys.lists(), query] as const,
  details: () => [...articleKeys.all, 'detail'] as const,
  detail: (id: string) => [...articleKeys.details(), id] as const,
};

/**
 * Get article by ID query hook
 * @param id - Article ID
 * @param enabled - Whether the query should run (default: true)
 */
export const useArticle = (id: string, enabled = true) => {
  return useQuery({
    queryKey: articleKeys.detail(id),
    queryFn: async () => {
      const response = await getArticle(id);
      if (response.status === 'Success' && response.result) {
        return Array.isArray(response.result) ? response.result[0] : response.result;
      }
      throw new Error('Failed to fetch article');
    },
    enabled: enabled && !!id,
  });
};

/**
 * Get articles list query hook
 * @param query - Query parameters
 * @param enabled - Whether the query should run (default: true)
 */
export const useArticles = (query?: QueryArticlesRequest, enabled = true) => {
  return useQuery({
    queryKey: articleKeys.list(query),
    queryFn: async () => {
      const response = await getArticles(query);
      if (response.status === 'Success' && response.result) {
        return Array.isArray(response.result)
          ? response.result[0]
          : response.result;
      }
      throw new Error('Failed to fetch articles');
    },
    enabled,
  });
};

/**
 * Create article mutation hook
 */
export const useCreateArticleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateArticleRequest) => createArticle(data),
    onSuccess: () => {
      // Invalidate articles list to refetch
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
  });
};

/**
 * Update article mutation hook
 */
export const useUpdateArticleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateArticleRequest }) =>
      updateArticle(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both the specific article and the list
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
  });
};

/**
 * Delete article mutation hook
 */
export const useDeleteArticleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteArticle(id),
    onSuccess: () => {
      // Invalidate articles list to refetch
      queryClient.invalidateQueries({ queryKey: articleKeys.lists() });
    },
  });
};

/**
 * Like article mutation hook
 */
export const useLikeArticleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => likeArticle(id),
    onSuccess: (_, id) => {
      // Invalidate the specific article to update like count
      queryClient.invalidateQueries({ queryKey: articleKeys.detail(id) });
    },
  });
};

