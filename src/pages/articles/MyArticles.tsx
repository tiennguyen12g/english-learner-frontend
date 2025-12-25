import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ButtonCommon, Input } from "@tnbt/react-favorit-style";
import { useAuthStore } from "@/state/zustand";
import { getArticles, deleteArticle } from "@/apis/article.api";
import { type Article, type QueryArticlesRequest } from "@/types/api.types";
import { getImageUrl } from "@/utils/imageUrl";
import { useToastSeri } from "@/hooks/useToastSeri";
import { 
  MdAdd, 
  MdEdit, 
  MdDelete, 
  MdSearch,
  MdChevronLeft,
  MdChevronRight,
  MdVisibility,
  MdVisibilityOff,
  MdArticle
} from "react-icons/md";

export default function MyArticles() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { successToast, errorToast } = useToastSeri();
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalArticles, setTotalArticles] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const articlesPerPage = 12;

  useEffect(() => {
    if (user?._id) {
      fetchMyArticles();
    }
  }, [currentPage, searchQuery, user?._id]);

  const fetchMyArticles = async () => {
    if (!user?._id) return;
    
    setIsLoading(true);
    try {
      const params: QueryArticlesRequest = {
        page: currentPage,
        limit: articlesPerPage,
        authorId: user._id, // Filter by current user's ID
        ...(searchQuery && { search: searchQuery }),
      };

      const response = await getArticles(params);
      
      if (response.status === 'Success' && response.result) {
        const result = response.result as any;
        if (result.articles) {
          setArticles(result.articles);
          setTotalPages(result.totalPages || 1);
          setTotalArticles(result.total || 0);
        } else if (Array.isArray(result)) {
          setArticles(result.slice(0, articlesPerPage));
          setTotalPages(1);
          setTotalArticles(result.length);
        }
      }
    } catch (error) {
      console.error("Error fetching articles:", error);
      setArticles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchMyArticles();
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateArticle = () => {
    navigate('/articles/create');
  };

  const handleEditArticle = (articleId: string) => {
    navigate(`/articles/edit/${articleId}`);
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!window.confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await deleteArticle(articleId);
      if (response.status === 'Success') {
        successToast('Success', 'Article deleted successfully');
        fetchMyArticles(); // Refresh list
      } else {
        throw new Error('Failed to delete article');
      }
    } catch (error: any) {
      console.error('Error deleting article:', error);
      const errorMessage = error?.response?.data?.result?.message || error?.message || 'Failed to delete article';
      errorToast('Error', errorMessage);
    }
  };

  const handleViewArticle = (articleId: string) => {
    navigate(`/articles/${articleId}`);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Please log in to view your articles</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 w-[calc(100vw-8px)]">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate("/dashboard")}
                className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                aria-label="Go back"
              >
                <MdArticle className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">My Articles</h1>
            </div>
            <ButtonCommon
              onClick={handleCreateArticle}
              variant="submit"
              size="md"
              icon={MdAdd}
              iconPosition="left"
            >
              Create Article
            </ButtonCommon>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Box */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative max-w-md">
            <Input
              type="text"
              value={searchQuery}
              onChange={(value) => setSearchQuery(value)}
              placeholder="Search your articles..."
              leftIcon={MdSearch}
              fullWidth
              size="md"
            />
          </div>
        </form>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-600 dark:text-gray-400">Loading articles...</div>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12">
            <MdArticle className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
              You haven't created any articles yet.
            </p>
            <ButtonCommon
              onClick={handleCreateArticle}
              variant="submit"
              size="md"
              icon={MdAdd}
              iconPosition="left"
            >
              Create Your First Article
            </ButtonCommon>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              Showing {articles.length} of {totalArticles} articles
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {articles.map((article) => (
                <div
                  key={article._id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  {/* Cover Image */}
                  {article.coverImage && (
                    <div className="w-full h-48 overflow-hidden">
                      <img
                        src={getImageUrl(article.coverImage)}
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="p-5">
                    {/* Status Badges */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                        article.status === 'published' 
                          ? 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400'
                          : article.status === 'draft'
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                      }`}>
                        {article.status ? article.status.charAt(0).toUpperCase() + article.status.slice(1) : 'Draft'}
                      </span>
                      {article.isPublic ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                          <MdVisibility className="w-3 h-3" />
                          Public
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                          <MdVisibilityOff className="w-3 h-3" />
                          Private
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {article.title}
                    </h3>
                    
                    {/* Excerpt */}
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                      {article.excerpt || article.content.substring(0, 100).replace(/<[^>]*>/g, '') + '...'}
                    </p>

                    {/* Meta Info */}
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                      <span>
                        {new Date(article.createdAt || '').toLocaleDateString()}
                      </span>
                      <span>
                        {article.viewCount || 0} views
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <ButtonCommon
                        onClick={() => handleViewArticle(article._id!)}
                        variant="continue"
                        size="sm"
                        className="flex-1"
                      >
                        View
                      </ButtonCommon>
                      <ButtonCommon
                        onClick={() => handleEditArticle(article._id!)}
                        variant="submit"
                        size="sm"
                        icon={MdEdit}
                        iconPosition="left"
                        className="flex-1"
                      >
                        Edit
                      </ButtonCommon>
                      <ButtonCommon
                        onClick={() => handleDeleteArticle(article._id!)}
                        variant="cancel"
                        size="sm"
                        icon={MdDelete}
                        iconPosition="left"
                      >
                        Delete
                      </ButtonCommon>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Previous page"
                >
                  <MdChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
                
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-4 py-2 rounded-lg border transition-colors ${
                            currentPage === page
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="px-2 text-gray-500">...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Next page"
                >
                  <MdChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

