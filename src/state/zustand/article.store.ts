import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Article } from '@/types/api.types';

/**
 * Article Store State Interface
 */
interface ArticleState {
  // Current article being edited
  currentArticle: Article | null;
  
  // Draft articles (auto-saved)
  drafts: Record<string, Article>;
  
  // Actions
  setCurrentArticle: (article: Article | null) => void;
  saveDraft: (articleId: string, article: Partial<Article>) => void;
  getDraft: (articleId: string) => Article | null;
  clearDraft: (articleId: string) => void;
  clearAllDrafts: () => void;
}

/**
 * Article Store with localStorage persistence for drafts
 */
export const useArticleStore = create<ArticleState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentArticle: null,
      drafts: {},

      // Set current article being edited
      setCurrentArticle: (article) => {
        set({ currentArticle: article });
      },

      // Save draft article
      saveDraft: (articleId, article) => {
        set((state) => {
          const existingDraft = state.drafts[articleId] || {};
          return {
            drafts: {
              ...state.drafts,
              [articleId]: {
                ...existingDraft,
                ...article,
                _id: articleId,
                updatedAt: new Date().toISOString(),
              } as Article,
            },
          };
        });
      },

      // Get draft article
      getDraft: (articleId) => {
        return get().drafts[articleId] || null;
      },

      // Clear draft article
      clearDraft: (articleId) => {
        set((state) => {
          const { [articleId]: removed, ...rest } = state.drafts;
          return { drafts: rest };
        });
      },

      // Clear all drafts
      clearAllDrafts: () => {
        set({ drafts: {} });
      },
    }),
    {
      name: 'article-storage', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist drafts, not currentArticle
      partialize: (state) => ({
        drafts: state.drafts,
      }),
    }
  )
);

