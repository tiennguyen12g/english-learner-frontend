import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getVocabularies,
  getVocabulary,
  getPinnedVocabularies,
  createVocabulary,
  updateVocabulary,
  togglePinVocabulary,
  deleteVocabulary,
  type QueryVocabulariesRequest,
  type CreateVocabularyRequest,
  type UpdateVocabularyRequest,
  type Vocabulary,
} from '@/apis/vocabulary.api';
import { useToastSeri } from '@/hooks/useToastSeri';

/**
 * Query key factory for vocabulary
 */
export const vocabularyKeys = {
  all: ['vocabulary'] as const,
  lists: () => [...vocabularyKeys.all, 'list'] as const,
  list: (params?: QueryVocabulariesRequest) => [...vocabularyKeys.lists(), params] as const,
  details: () => [...vocabularyKeys.all, 'detail'] as const,
  detail: (id: string) => [...vocabularyKeys.details(), id] as const,
  pinned: () => [...vocabularyKeys.all, 'pinned'] as const,
};

/**
 * Get vocabulary list with pagination and filters
 */
export const useVocabularies = (params?: QueryVocabulariesRequest) => {
  return useQuery({
    queryKey: vocabularyKeys.list(params),
    queryFn: async () => {
      const response = await getVocabularies(params);
      if (response.status === 'Success' && response.result) {
        return response.result;
      }
      throw new Error('Failed to fetch vocabularies');
    },
  });
};

/**
 * Get single vocabulary by ID
 */
export const useVocabulary = (id: string | undefined) => {
  return useQuery({
    queryKey: vocabularyKeys.detail(id || ''),
    queryFn: async () => {
      if (!id) return null;
      const response = await getVocabulary(id);
      if (response.status === 'Success' && response.result) {
        return response.result;
      }
      throw new Error('Failed to fetch vocabulary');
    },
    enabled: !!id,
  });
};

/**
 * Get pinned vocabularies
 */
export const usePinnedVocabularies = () => {
  return useQuery({
    queryKey: vocabularyKeys.pinned(),
    queryFn: async () => {
      const response = await getPinnedVocabularies();
      if (response.status === 'Success' && response.result) {
        return response.result;
      }
      throw new Error('Failed to fetch pinned vocabularies');
    },
  });
};

/**
 * Create vocabulary mutation
 */
export const useCreateVocabularyMutation = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToastSeri();

  return useMutation({
    mutationFn: (data: CreateVocabularyRequest) => createVocabulary(data),
    onSuccess: (response) => {
      if (response.status === 'Success') {
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.pinned() });
        successToast('Success', 'Vocabulary created successfully');
      } else {
        errorToast('Error', 'Failed to create vocabulary');
      }
    },
    onError: () => {
      errorToast('Error', 'Failed to create vocabulary');
    },
  });
};

/**
 * Update vocabulary mutation
 */
export const useUpdateVocabularyMutation = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToastSeri();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateVocabularyRequest }) =>
      updateVocabulary(id, data),
    onSuccess: (response, variables) => {
      if (response.status === 'Success') {
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.detail(variables.id) });
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.pinned() });
        successToast('Success', 'Vocabulary updated successfully');
      } else {
        errorToast('Error', 'Failed to update vocabulary');
      }
    },
    onError: () => {
      errorToast('Error', 'Failed to update vocabulary');
    },
  });
};

/**
 * Toggle pin vocabulary mutation
 */
export const useTogglePinVocabularyMutation = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToastSeri();

  return useMutation({
    mutationFn: (id: string) => togglePinVocabulary(id),
    onSuccess: (response) => {
      if (response.status === 'Success') {
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.pinned() });
        queryClient.invalidateQueries({ queryKey: vocabularyKeys.all });
        successToast('Success', 'Pin status updated');
      } else {
        errorToast('Error', 'Failed to update pin status');
      }
    },
    onError: () => {
      errorToast('Error', 'Failed to update pin status');
    },
  });
};

/**
 * Delete vocabulary mutation
 */
export const useDeleteVocabularyMutation = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToastSeri();

  return useMutation({
    mutationFn: (id: string) => deleteVocabulary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.pinned() });
      successToast('Success', 'Vocabulary deleted successfully');
    },
    onError: () => {
      errorToast('Error', 'Failed to delete vocabulary');
    },
  });
};

