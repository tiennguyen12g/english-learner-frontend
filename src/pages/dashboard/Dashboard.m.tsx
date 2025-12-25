import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ButtonCommon, Input } from "@tnbt/react-favorit-style";
import { useAuthStore } from "@/state/zustand";
import { getArticles } from "@/apis/article.api";
import { type Article, type QueryArticlesRequest } from "@/types/api.types";
import { getImageUrl } from "@/utils/imageUrl";
import { 
  MdBook, 
  MdMic, 
  MdMenuBook, 
  MdEdit, 
  MdHeadphones,
  MdSearch,
  MdAdd,
  MdChevronLeft,
  MdChevronRight,
  MdMenu,
  MdClose
} from "react-icons/md";

interface SectionCard {
  id: 'vocabulary' | 'speaking' | 'reading' | 'writing' | 'listening';
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

export default function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalArticles, setTotalArticles] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const articlesPerPage = 12;

  // Check if user is manager or admin
  const isManagerOrAdmin = user?.role === 'manager' || user?.role === 'admin';

  // Fetch articles
  useEffect(() => {
    fetchArticles();
  }, [currentPage, searchQuery]);

  const fetchArticles = async () => {
    setIsLoading(true);
    try {
      const params: QueryArticlesRequest = {
        page: currentPage,
        limit: articlesPerPage,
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
    fetchArticles();
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const sectionCards: SectionCard[] = [
    {
      id: 'vocabulary',
      title: 'Vocabulary',
      description: 'Expand your word bank',
      icon: <MdBook className="w-6 h-6" />,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900',
    },
    {
      id: 'speaking',
      title: 'Speaking',
      description: 'Practice pronunciation',
      icon: <MdMic className="w-6 h-6" />,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900',
    },
    {
      id: 'reading',
      title: 'Reading',
      description: 'Improve comprehension',
      icon: <MdMenuBook className="w-6 h-6" />,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900',
    },
    {
      id: 'writing',
      title: 'Writing',
      description: 'Enhance your skills',
      icon: <MdEdit className="w-6 h-6" />,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900',
    },
    {
      id: 'listening',
      title: 'Listening',
      description: 'Train your ears',
      icon: <MdHeadphones className="w-6 h-6" />,
      color: 'text-pink-600 dark:text-pink-400',
      bgColor: 'bg-pink-100 dark:bg-pink-900',
    },
  ];

  const handleSectionClick = (sectionId: string) => {
    navigate(`/dashboard/${sectionId}`);
    setMobileMenuOpen(false);
  };

  const handleArticleClick = (articleId: string) => {
    navigate(`/articles/${articleId}`);
  };

  const handleWriteArticle = () => {
    navigate('/articles/create');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 w-full">
      {/* Mobile Navigation Bar */}
      <nav className="sticky top-0 z-50 w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="px-4 py-3">
          <div className="flex justify-between items-center">
            <button 
              onClick={() => navigate("/")} 
              className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            >
              English Learner
            </button>
            <div className="flex items-center gap-2">
              {user && (
                <ButtonCommon
                  onClick={() => navigate("/articles/my")}
                  variant="submit"
                  size="sm"
                  icon={MdEdit}
                  iconPosition="left"
                  className="hidden sm:flex"
                >
                  My Articles
                </ButtonCommon>
              )}
              {isManagerOrAdmin && (
                <ButtonCommon
                  onClick={handleWriteArticle}
                  variant="submit"
                  size="sm"
                  icon={MdAdd}
                  iconPosition="left"
                  className="hidden sm:flex"
                >
                  Write
                </ButtonCommon>
              )}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <MdClose className="w-6 h-6" /> : <MdMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="px-4 py-3 space-y-2">
              <button
                onClick={() => {
                  navigate("/");
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
              >
                Home
              </button>
              <button
                onClick={() => {
                  navigate("/dashboard");
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
              >
                Dashboard
              </button>
              {user && (
                <button
                  onClick={() => {
                    navigate("/articles/my");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                >
                  My Articles
                </button>
              )}
              {isManagerOrAdmin && (
                <button
                  onClick={() => {
                    handleWriteArticle();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                >
                  Write Article
                </button>
              )}
              {user ? (
                <button
                  onClick={() => {
                    navigate("/profile");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                >
                  {user.profile?.lastName || "English"} {user.profile?.firstName || "Learner"}
                </button>
              ) : (
                <button
                  onClick={() => {
                    navigate("/auth");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                >
                  Sign Up / Login
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8">
        <div className="px-4">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Learning Dashboard
            </h1>
            <p className="text-base text-gray-600 dark:text-gray-300">
              Choose a section to start your English learning journey
            </p>
          </div>

          {/* Section Cards - Mobile Optimized */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {sectionCards.map((card) => (
              <button
                key={card.id}
                onClick={() => handleSectionClick(card.id)}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-md active:scale-95 transition-transform text-left"
              >
                <div className={`${card.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-3`}>
                  <div className={card.color}>
                    {card.icon}
                  </div>
                </div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                  {card.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                  {card.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Section */}
      <section className="bg-white dark:bg-gray-900 py-6">
        <div className="px-4">
          {/* Header */}
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              Articles
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {totalArticles > 0 ? `Showing ${articles.length} of ${totalArticles} articles` : 'No articles found'}
            </p>
          </div>

          {/* Action Buttons - Mobile */}
          <div className="flex gap-2 mb-4">
            {user && (
              <ButtonCommon
                onClick={() => navigate("/articles/my")}
                variant="submit"
                size="sm"
                icon={MdEdit}
                iconPosition="left"
                className="flex-1"
              >
                My Articles
              </ButtonCommon>
            )}
            {isManagerOrAdmin && (
              <ButtonCommon
                onClick={handleWriteArticle}
                variant="submit"
                size="sm"
                icon={MdAdd}
                iconPosition="left"
                className="flex-1"
              >
                Write
              </ButtonCommon>
            )}
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="mb-6">
            <Input
              type="text"
              value={searchQuery}
              onChange={(value) => setSearchQuery(value)}
              placeholder="Search articles..."
              leftIcon={MdSearch}
              fullWidth
              size="md"
            />
          </form>

          {/* Articles List - Mobile Optimized */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-gray-600 dark:text-gray-400">Loading articles...</div>
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">
                No articles found. {isManagerOrAdmin && "Try writing your first article!"}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {articles.map((article) => (
                  <button
                    key={article._id}
                    onClick={() => article._id && handleArticleClick(article._id)}
                    className="w-full bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 text-left border border-gray-200 dark:border-gray-700 overflow-hidden active:scale-[0.98]"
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
                    
                    <div className="p-4">
                      {/* Category */}
                      {article.categories && article.categories.length > 0 && (
                        <div className="mb-2">
                          <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                            {article.categories[0].charAt(0).toUpperCase() + article.categories[0].slice(1)}
                          </span>
                        </div>
                      )}
                      
                      {/* Title */}
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                        {article.title}
                      </h3>
                      
                      {/* Excerpt */}
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                        {article.excerpt || article.content.substring(0, 80).replace(/<[^>]*>/g, '') + '...'}
                      </p>
                      
                      {/* Author and Date */}
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span className="truncate mr-2">
                          {article.author?.firstName && article.author?.lastName
                            ? `${article.author.firstName} ${article.author.lastName}`
                            : article.author?.firstName || article.author?.email || 'Unknown Author'}
                        </span>
                        <span className="flex-shrink-0">
                          {new Date(article.createdAt || '').toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Pagination - Mobile Optimized */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-6">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed active:bg-gray-100 dark:active:bg-gray-800"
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
                            className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                              currentPage === page
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 dark:border-gray-600 active:bg-gray-100 dark:active:bg-gray-800 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page} className="px-1 text-gray-500">...</span>;
                      }
                      return null;
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed active:bg-gray-100 dark:active:bg-gray-800"
                    aria-label="Next page"
                  >
                    <MdChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

