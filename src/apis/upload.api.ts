import { apiClient } from './client';
import type { ResponseDataOutput } from '@/types/api.types';

/**
 * Upload API
 * Handles file uploads
 */

const UPLOAD_BASE_PATH = '/api/v1/articles';

/**
 * Upload cover image for article
 * POST /api/v1/articles/upload-image
 * 
 * @param file - Image file to upload
 * @returns Promise with upload response containing URL and filename
 */
export const uploadArticleImage = async (
  file: File
): Promise<ResponseDataOutput<{ url: string; filename: string }>> => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await apiClient.post<ResponseDataOutput<{ url: string; filename: string }>>(
    `${UPLOAD_BASE_PATH}/upload-image`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

/**
 * Upload API object
 */
export const UploadAPI = {
  uploadArticleImage,
};

export default UploadAPI;

