import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ButtonCommon } from "@tnbt/react-favorit-style";
import { useAuthStore } from "@/state/zustand";
import { getArticleById, likeArticle } from "@/apis/article.api";
import { useToastSeri } from "@/hooks/useToastSeri";
import { getImageUrl } from "@/utils/imageUrl";
import { MdArrowBack, MdFavorite, MdFavoriteBorder, MdEdit, MdDelete } from "react-icons/md";
// import ConvertDocProperly from "@/components/quill-editor-package/ConvertDocProperly";
import { ConvertDocProperly } from "@tnbt/quill-editor";
import ImageFullscreenViewer from "@/components/ui/ImageFullscreenViewer";
import { useImageFullscreen } from "@/hooks/useImageFullscreen";
import { makeImagesClickable } from "@/utils/imageClickHandler";
export default function ArticleDetail() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { successToast, errorToast } = useToastSeri();
  const [article, setArticle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiking, setIsLiking] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const { isOpen, imageUrl, openViewer, closeViewer } = useImageFullscreen();

  useEffect(() => {
    if (id) {
      loadArticle(id);
    }
  }, [id]);

  const loadArticle = async (articleId: string) => {
    setIsLoading(true);
    try {
      const response = await getArticleById(articleId);
      if (response.status === "Success" && response.result) {
        setArticle(response.result);
      } else {
        throw new Error("Article not found");
      }
    } catch (error: any) {
      console.error("Error loading article:", error);
      errorToast("Error", "Failed to load article");
      navigate("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  // Make images clickable after content is rendered
  // Use useRef to store the callback so it doesn't cause re-renders
  const openViewerRef = React.useRef(openViewer);
  
  // Update ref when callback changes
  useEffect(() => {
    openViewerRef.current = openViewer;
  }, [openViewer]);

  useEffect(() => {
    if (!article || !contentRef.current) return;

    let cleanup: (() => void) | undefined;

    // Function to setup image click handlers
    const setupImageHandlers = () => {
      // Cleanup previous handlers if they exist
      if (cleanup) {
        cleanup();
      }
      
      // Use ref to avoid dependency on openViewer
      cleanup = makeImagesClickable('.article-content', (url) => {
        openViewerRef.current(url);
      });
    };

    // Small delay to ensure DOM is updated after dangerouslySetInnerHTML
    const timeoutId = setTimeout(setupImageHandlers, 100);

    // Cleanup on unmount or when article changes
    return () => {
      clearTimeout(timeoutId);
      if (cleanup) {
        cleanup();
      }
    };
  }, [article]); // Only depend on article, not openViewer

  const handleLike = async () => {
    if (!id || isLiking) return;
    
    setIsLiking(true);
    try {
      const response = await likeArticle(id);
      if (response.status === "Success") {
        // Update like count locally
        setArticle((prev: any) => ({
          ...prev,
          likeCount: (prev.likeCount || 0) + 1,
        }));
        successToast("Success", "Article liked!");
      }
    } catch (error: any) {
      console.error("Error liking article:", error);
      errorToast("Error", "Failed to like article");
    } finally {
      setIsLiking(false);
    }
  };

  const handleEdit = () => {
    if (article && id) {
      navigate(`/articles/edit/${id}`);
    }
  };

  const isAuthor = user?._id === article?.authorId;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading article...</div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Article not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 w-[calc(100vw-8px)]">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              aria-label="Go back"
            >
              <MdArrowBack className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              {isAuthor && (
                <ButtonCommon
                  onClick={handleEdit}
                  variant="submit"
                  size="sm"
                  icon={MdEdit}
                  iconPosition="left"
                >
                  Edit
                </ButtonCommon>
              )}
              <ButtonCommon
                onClick={handleLike}
                variant="agree"
                size="sm"
                icon={isLiking ? MdFavorite : MdFavoriteBorder}
                iconPosition="left"
                disabled={isLiking}
              >
                {article.likeCount || 0}
              </ButtonCommon>
            </div>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cover Image */}
        {article.coverImage && (
          <div className="mb-8 rounded-lg overflow-hidden">
            <img
              src={getImageUrl(article.coverImage)}
              alt={article.title}
              className="w-full h-96 object-cover cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => openViewer(getImageUrl(article.coverImage))}
            />
          </div>
        )}

        {/* Header */}
        <header className="mb-8">
          {/* Categories */}
          {article.categories && article.categories.length > 0 && (
            <div className="mb-4">
              {article.categories.map((category: string, index: number) => (
                <span
                  key={index}
                  className="inline-block px-3 py-1 mr-2 text-sm font-semibold rounded bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400"
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {article.title}
          </h1>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-6">
            <div className="flex items-center gap-2">
              <span className="font-medium">By:</span>
              <span>
                {article.author?.firstName && article.author?.lastName
                  ? `${article.author.firstName} ${article.author.lastName}`
                  : article.author?.firstName || article.author?.email || 'Unknown Author'}
              </span>
            </div>
            <span>•</span>
            <span>
              {new Date(article.createdAt || '').toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
            {article.viewCount !== undefined && (
              <>
                <span>•</span>
                <span>{article.viewCount} views</span>
              </>
            )}
          </div>

          {/* Excerpt */}
          {article.excerpt && (
            <p className="text-xl text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
              {article.excerpt}
            </p>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag: string, index: number) => (
                <span
                  key={index}
                  className="px-3 py-1 text-sm rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Content */}
        <div
          ref={contentRef}
          className="article-content prose prose-lg dark:prose-invert max-w-none
            prose-headings:text-gray-900 dark:prose-headings:text-white
            prose-p:text-gray-700 dark:prose-p:text-gray-300
            prose-a:text-blue-600 dark:prose-a:text-blue-400
            prose-strong:text-gray-900 dark:prose-strong:text-white
            prose-code:text-gray-900 dark:prose-code:text-gray-100
            prose-pre:bg-gray-100 dark:prose-pre:bg-gray-800
            prose-img:rounded-lg
            prose-blockquote:border-l-blue-600 dark:prose-blockquote:border-l-blue-400
            prose-blockquote:text-gray-700 dark:prose-blockquote:text-gray-300"
          dangerouslySetInnerHTML={{ __html:  ConvertDocProperly({ documentValue: article.content }) || article.content }}
        />
      </article>

      {/* Full-screen Image Viewer */}
      <ImageFullscreenViewer
        imageUrl={imageUrl}
        isOpen={isOpen}
        onClose={closeViewer}
      />
    </div>
  );
}

