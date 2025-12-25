import { apiClient } from './client';
import type { ResponseDataOutput } from '@/types/api.types';

const VOCABULARY_BASE_PATH = '/api/v1/vocabulary';

/**
 * Vocabulary Types
 */
export interface Example {
  sentence: string;
  translation?: string;
  showTranslation?: boolean;
}

export interface MeaningGroup {
  wordType?: string[];
  meaning: string;
  translation?: string;
  examples?: Example[];
}

export interface Vocabulary {
  _id?: string;
  userId: string;
  word: string;
  phonetic?: string;
  commonMeaning?: string;
  meaningGroups?: MeaningGroup[];
  tags?: {
    themes?: string[];
    actions?: string[];
  };
  imageUrl?: string;
  synonyms?: string[];
  showTranslation?: boolean;
  difficulty: number;
  notes?: string;
  isPinned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateVocabularyRequest {
  word: string;
  phonetic?: string;
  commonMeaning?: string;
  meaningGroups?: MeaningGroup[];
  tags?: {
    themes?: string[];
    actions?: string[];
  };
  imageUrl?: string;
  synonyms?: string[];
  showTranslation?: boolean;
  difficulty: number;
  notes?: string;
  isPinned?: boolean;
}

export interface UpdateVocabularyRequest {
  word?: string;
  phonetic?: string;
  commonMeaning?: string;
  meaningGroups?: MeaningGroup[];
  tags?: {
    themes?: string[];
    actions?: string[];
  };
  imageUrl?: string;
  synonyms?: string[];
  showTranslation?: boolean;
  difficulty?: number;
  notes?: string;
  isPinned?: boolean;
}

export interface QueryVocabulariesRequest {
  page?: number;
  limit?: number;
  search?: string;
  tags?: string;
  wordType?: string;
  difficulty?: number;
  isPinned?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'word' | 'difficulty';
  sortOrder?: 'asc' | 'desc';
}

export interface VocabularyListResponse {
  vocabularies: Vocabulary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Create a new vocabulary
 * POST /api/v1/vocabulary
 */
export const createVocabulary = async (
  data: CreateVocabularyRequest
): Promise<ResponseDataOutput<Vocabulary>> => {
  const response = await apiClient.post<ResponseDataOutput<Vocabulary>>(
    VOCABULARY_BASE_PATH,
    data
  );
  return response.data;
};

/**
 * Get vocabulary by ID
 * GET /api/v1/vocabulary/:id
 */
export const getVocabulary = async (
  id: string
): Promise<ResponseDataOutput<Vocabulary>> => {
  const response = await apiClient.get<ResponseDataOutput<Vocabulary>>(
    `${VOCABULARY_BASE_PATH}/${id}`
  );
  return response.data;
};

/**
 * Get vocabulary list with pagination and filters
 * GET /api/v1/vocabulary
 */
export const getVocabularies = async (
  params?: QueryVocabulariesRequest
): Promise<ResponseDataOutput<VocabularyListResponse>> => {
  const response = await apiClient.get<ResponseDataOutput<VocabularyListResponse>>(
    VOCABULARY_BASE_PATH,
    { params }
  );
  return response.data;
};

/**
 * Get pinned vocabularies
 * GET /api/v1/vocabulary/pinned/list
 */
export const getPinnedVocabularies = async (): Promise<ResponseDataOutput<Vocabulary[]>> => {
  const response = await apiClient.get<ResponseDataOutput<Vocabulary[]>>(
    `${VOCABULARY_BASE_PATH}/pinned/list`
  );
  return response.data;
};

/**
 * Update vocabulary
 * PUT /api/v1/vocabulary/:id
 */
export const updateVocabulary = async (
  id: string,
  data: UpdateVocabularyRequest
): Promise<ResponseDataOutput<Vocabulary>> => {
  const response = await apiClient.put<ResponseDataOutput<Vocabulary>>(
    `${VOCABULARY_BASE_PATH}/${id}`,
    data
  );
  return response.data;
};

/**
 * Toggle pin status
 * PATCH /api/v1/vocabulary/:id/pin
 */
export const togglePinVocabulary = async (
  id: string
): Promise<ResponseDataOutput<Vocabulary>> => {
  const response = await apiClient.patch<ResponseDataOutput<Vocabulary>>(
    `${VOCABULARY_BASE_PATH}/${id}/pin`
  );
  return response.data;
};

/**
 * Delete vocabulary
 * DELETE /api/v1/vocabulary/:id
 */
export const deleteVocabulary = async (
  id: string
): Promise<ResponseDataOutput<{ success: boolean }>> => {
  const response = await apiClient.delete<ResponseDataOutput<{ success: boolean }>>(
    `${VOCABULARY_BASE_PATH}/${id}`
  );
  return response.data;
};

