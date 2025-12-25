/**
 * QuillEditorUsage Component
 * Refactored to use the new Article API and Zustand store
 * Compatible with the English Learner design system
 */

import React, { useState, useRef, useEffect } from "react";
import { QuillEditorTNBT, QuillEditorTNBT_DefaultCss, type QuillEditorRef } from "@tnbt/quill-editor";
import { useCreateArticleMutation, useUpdateArticleMutation } from "@/state/queries/article.query";
import { useArticleStore } from "@/state/zustand";
import { useToastSeri } from "@/hooks/useToastSeri";
import { Notification } from "@tnbt/react-favorit-style";
import type { NotificationPosition } from "@tnbt/react-favorit-style";
import type { Article, ArticleStatus } from "@/types/api.types";
import { processImagesInContent, compressImage } from "@/utils/imageProcessor";
import { uploadArticleImage } from "@/apis/upload.api";
import { getImageUrl } from "@/utils/imageUrl";

interface QuillEditorUsageProps {
  articleId?: string; // If provided, will load and update existing article
  initialContent?: string; // Initial content for new article
  onSave?: (article: Article) => void; // Callback when article is saved
  onError?: (error: Error) => void; // Callback for errors
  onChange?: (content: string) => void; // Callback when content changes
  editorRef?: React.RefObject<QuillEditorRef | null>; // Optional ref to access editor methods
}

export default function QuillEditorUsage({
  articleId,
  initialContent = "",
  onSave,
  onError,
  onChange,
  editorRef: externalRef,
}: QuillEditorUsageProps) {
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const internalRef = useRef<QuillEditorRef>(null);
  const editorRef = externalRef || internalRef;

  // Zustand store for drafts
  const { saveDraft, getDraft, clearDraft, setCurrentArticle } = useArticleStore();
  
  // React Query mutations
  const createMutation = useCreateArticleMutation();
  const updateMutation = useUpdateArticleMutation();
  
  // Toast notifications
  const { notificationToasts, successToast, errorToast, removeToast } = useToastSeri();

  // Load draft or article on mount
  useEffect(() => {
    if (articleId) {
      // Try to load draft first
      const draft = getDraft(articleId);
      if (draft && draft.content) {
        setContent(draft.content);
        setCurrentArticle(draft);
      }
      // TODO: Load actual article from API if needed
      // You can use useArticle hook here if you want to load from server
    }
  }, [articleId, getDraft, setCurrentArticle]);

  // Handle creating a new article
  const handleCreate = async (data: any) => {
    try {
      setIsSaving(true);

      // Process images before saving (extract base64, upload, replace with URLs)
      const processedContent = await processImagesInContent(
        data.content,
        handleImageUpload
      );

      const articleData = {
        title: data.metadata?.title || "Untitled Article",
        content: processedContent, // Use processed content with URLs instead of base64
        excerpt: data.metadata?.excerpt || extractExcerpt(processedContent),
        status: (data.metadata?.status || "draft") as ArticleStatus,
        tags: data.metadata?.tags || [],
        categories: data.metadata?.categories || [],
        coverImage: data.metadata?.coverImage,
        metadata: data.metadata || {},
      };

      const response = await createMutation.mutateAsync(articleData);

      if (response.status === "Success" && response.result) {
        const result = Array.isArray(response.result) ? response.result[0] : response.result;
        
        // Type guard to check if result is an Article (not ResponseDataWhenError)
        const isArticle = (obj: any): obj is Article => {
          return obj && typeof obj === 'object' && '_id' in obj && 'title' in obj && 'content' in obj;
        };

        if (!isArticle(result)) {
          const errorMsg = (result as any)?.errorMessage || "Failed to create article";
          errorToast("Error", errorMsg);
          return {
            success: false,
            error: errorMsg,
          };
        }

        const article = result;
        
        // Clear draft if exists
        if (article._id) {
          clearDraft(article._id);
        }

        successToast("Article Created", "Your article has been created successfully!");
        
        if (onSave) {
          onSave(article);
        }

        return {
          success: true,
          articleId: article._id,
          message: "Article created successfully",
        };
      } else {
        const errorMsg = (response.result as any)?.errorMessage || "Failed to create article";
        errorToast("Error", errorMsg);
        return {
          success: false,
          error: errorMsg,
        };
      }
    } catch (error: any) {
      const errorMsg = error?.response?.data?.result?.errorMessage || error?.message || "An error occurred";
      errorToast("Error", errorMsg);
      
      if (onError) {
        onError(error);
      }

      return {
        success: false,
        error: errorMsg,
      };
    } finally {
      setIsSaving(false);
    }
  };

  // Handle updating an existing article
  const handleUpdate = async (data: any, articleId: string) => {
    try {
      setIsSaving(true);

      // Process images before saving (extract base64, upload, replace with URLs)
      const processedContent = await processImagesInContent(
        data.content,
        handleImageUpload
      );

      const updateData = {
        title: data.metadata?.title,
        content: processedContent, // Use processed content with URLs instead of base64
        excerpt: data.metadata?.excerpt || extractExcerpt(processedContent),
        status: data.metadata?.status as ArticleStatus,
        tags: data.metadata?.tags,
        categories: data.metadata?.categories,
        coverImage: data.metadata?.coverImage,
        metadata: data.metadata,
      };

      // Remove undefined values
      Object.keys(updateData).forEach(
        (key) => (updateData as any)[key] === undefined && delete (updateData as any)[key]
      );

      const response = await updateMutation.mutateAsync({
        id: articleId,
        data: updateData,
      });

      if (response.status === "Success" && response.result) {
        const result = Array.isArray(response.result) ? response.result[0] : response.result;
        
        // Type guard to check if result is an Article (not ResponseDataWhenError)
        const isArticle = (obj: any): obj is Article => {
          return obj && typeof obj === 'object' && '_id' in obj && 'title' in obj && 'content' in obj;
        };

        if (!isArticle(result)) {
          const errorMsg = (result as any)?.errorMessage || "Failed to update article";
          errorToast("Error", errorMsg);
          return {
            success: false,
            error: errorMsg,
          };
        }

        const article = result;
        
        // Clear draft
        clearDraft(articleId);
        setCurrentArticle(article);

        successToast("Article Updated", "Your article has been updated successfully!");

        if (onSave) {
          onSave(article);
        }

        return {
          success: true,
          message: "Article updated successfully",
        };
      } else {
        const errorMsg = (response.result as any)?.errorMessage || "Failed to update article";
        errorToast("Error", errorMsg);
        return {
          success: false,
          error: errorMsg,
        };
      }
    } catch (error: any) {
      const errorMsg = error?.response?.data?.result?.errorMessage || error?.message || "An error occurred";
      errorToast("Error", errorMsg);
      
      if (onError) {
        onError(error);
      }

      return {
        success: false,
        error: errorMsg,
      };
    } finally {
      setIsSaving(false);
    }
  };

  // Handle image upload - compresses image first, then uploads to server and returns URL
  const handleImageUpload = async (file: File): Promise<string> => {
    try {
      // Compress image before upload to reduce size
      const originalSizeMB = (file.size / 1024 / 1024).toFixed(2);
      let compressedFile = file;
      
      try {
        compressedFile = await compressImage(file);
        const compressedSizeMB = (compressedFile.size / 1024 / 1024).toFixed(2);
        console.log(`📸 Image compressed: ${originalSizeMB}MB → ${compressedSizeMB}MB`);
      } catch (compressError) {
        console.warn("Failed to compress image, uploading original:", compressError);
        // Continue with original file if compression fails
      }

      const response = await uploadArticleImage(compressedFile);
      if (response.status === "Success" && response.result) {
        const result = Array.isArray(response.result) ? response.result[0] : response.result;
        if (result && typeof result === "object" && "url" in result) {
          // Convert relative URL to absolute URL using API base URL
          // This ensures images load immediately when inserted into the editor
          return getImageUrl(result.url);
        } else {
          throw new Error("Invalid response format");
        }
      } else {
        throw new Error("Failed to upload image");
      }
    } catch (error: any) {
      console.error("Image upload error:", error);
      errorToast("Image Upload Failed", "Failed to upload image. Using local preview.");
      // Fallback to data URL only if upload fails (shouldn't happen often)
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
  };

  // Handle auto-save (save to draft)
  // Process images to avoid localStorage quota issues
  const handleAutoSave = async (data: any) => {
    try {
      const draftId = articleId || `draft-${Date.now()}`;
      
      // Process images before saving to draft to avoid localStorage quota issues
      // This converts base64 images to URLs, reducing storage size significantly
      let processedContent = data.content;
      try {
        processedContent = await processImagesInContent(
          data.content,
          handleImageUpload
        );
      } catch (imageError) {
        console.warn("Failed to process images in auto-save, saving original content:", imageError);
        // If image processing fails, still save the draft (might have base64 images)
      }
      
      saveDraft(draftId, {
        title: data.metadata?.title || "Untitled",
        content: processedContent, // Use processed content with URLs
        excerpt: data.metadata?.excerpt || extractExcerpt(processedContent),
        tags: data.metadata?.tags || [],
        categories: data.metadata?.categories || [],
        status: (data.metadata?.status || "draft") as ArticleStatus,
      });

      console.log("Draft auto-saved");
    } catch (error) {
      console.error("Auto-save failed:", error);
      // If auto-save fails due to quota, try to clear old drafts
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn("LocalStorage quota exceeded, clearing old drafts...");
        // Clear all drafts to free up space
        try {
          const { clearAllDrafts } = useArticleStore.getState();
          clearAllDrafts();
          errorToast("Storage Full", "Cleared old drafts to free up space. Please save your article.");
        } catch (clearError) {
          console.error("Failed to clear drafts:", clearError);
        }
      }
    }
  };
  const handleAutoSave_Stop = async (data: any) => {
    console.log("Auto-save stopped");
  }

  // Handle errors
  const handleError = (error: any) => {
    console.error("Editor error:", error);
    errorToast("Editor Error", `${error.type || "Error"}: ${error.message || "Unknown error"}`);
    
    if (onError) {
      onError(error);
    }
  };

  // Handle success
  const handleSuccess = (msg: string) => {
    successToast("Success", msg);
  };

  // Helper to extract excerpt from HTML content
  const extractExcerpt = (html: string, maxLength = 150): string => {
    const div = document.createElement("div");
    div.innerHTML = html;
    const text = div.textContent || div.innerText || "";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  // Helper to get position classes for toast rendering
  const getPositionClasses = (position: NotificationPosition = "top-right"): string => {
    const positionMap: Record<NotificationPosition, string> = {
      "top-left": "fixed top-4 left-4 z-50",
      "top-center": "fixed top-4 left-1/2 -translate-x-1/2 z-50",
      "top-right": "fixed top-4 right-4 z-50",
      "bottom-left": "fixed bottom-4 left-4 z-50",
      "bottom-center": "fixed bottom-4 left-1/2 -translate-x-1/2 z-50",
      "bottom-right": "fixed bottom-4 right-4 z-50",
    };
    return positionMap[position];
  };

  // Group toasts by position for rendering
  const toastsByPosition = React.useMemo(() => {
    const grouped: Record<NotificationPosition, typeof notificationToasts> = {
      "top-left": [],
      "top-center": [],
      "top-right": [],
      "bottom-left": [],
      "bottom-center": [],
      "bottom-right": [],
    };

    notificationToasts.forEach((toast) => {
      const position = toast.position || "top-right";
      grouped[position].push(toast);
    });

    return grouped;
  }, [notificationToasts]);

  return (
    <div className="relative w-full max-w-7xl py-4 px-0 md:py-6">
      {/* Loading indicator */}
      {isSaving && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-blue-700 dark:text-blue-300 text-sm">Saving article...</p>
        </div>
      )}

      {/* Quill Editor */}
      <QuillEditorTNBT_DefaultCss
        ref={editorRef}
        value={content}
        onChange={(newContent) => {
          setContent(newContent);
          onChange?.(newContent); // Notify parent of content changes
        }}
        onCreate={articleId ? undefined : handleCreate}
        onUpdate={articleId ? (data) => handleUpdate(data, articleId) : undefined}
        onImageUpload={handleImageUpload}
        onAutoSave={handleAutoSave_Stop}
        autoSave={true}
        autoSaveInterval={30000} // 30 seconds
        articleMetadata={{
          title: "New Article",
          tags: [],
        }}
        onSuccess={handleSuccess}
        onError={handleError}
        placeholder="Start writing your article here..."
        defaultImageWidth={600}
      />

      {/* Render toasts grouped by position */}
      {(Object.keys(toastsByPosition) as NotificationPosition[]).map((position) => {
        const toasts = toastsByPosition[position];
        if (toasts.length === 0) return null;

        return (
          <div key={position} className={`${getPositionClasses(position)} space-y-2`}>
            {toasts.map((toast) => (
              <Notification
                key={toast.id}
                {...toast}
                onClose={() => removeToast(toast.id)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
