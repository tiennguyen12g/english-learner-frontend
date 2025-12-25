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
  MdChevronRight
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
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalArticles, setTotalArticles] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const articlesPerPage = 12;

  // Check if user is manager or admin
  const isManagerOrAdmin = user?.role === 'manager' || user?.role === 'admin';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
          // Fallback if backend returns array directly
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
    setCurrentPage(1); // Reset to first page on new search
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
      icon: <MdBook className="w-8 h-8" />,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900',
    },
    {
      id: 'speaking',
      title: 'Speaking',
      description: 'Practice pronunciation',
      icon: <MdMic className="w-8 h-8" />,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900',
    },
    {
      id: 'reading',
      title: 'Reading',
      description: 'Improve comprehension',
      icon: <MdMenuBook className="w-8 h-8" />,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900',
    },
    {
      id: 'writing',
      title: 'Writing',
      description: 'Enhance your skills',
      icon: <MdEdit className="w-8 h-8" />,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900',
    },
    {
      id: 'listening',
      title: 'Listening',
      description: 'Train your ears',
      icon: <MdHeadphones className="w-8 h-8" />,
      color: 'text-pink-600 dark:text-pink-400',
      bgColor: 'bg-pink-100 dark:bg-pink-900',
    },
  ];

  const handleSectionClick = (sectionId: string) => {
    // Navigate to section page or filter articles by category
    navigate(`/${sectionId}`);
  };

  const handleArticleClick = (articleId: string) => {
    navigate(`/articles/${articleId}`);
  };

  const handleWriteArticle = () => {
    navigate('/articles/create');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 w-[calc(100vw-8px)]">
      {/* Navigation Bar */}
      <nav
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled ? "bg-white/95 dark:bg-gray-800/95 backdrop-blur-md shadow-lg" : "bg-transparent"
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex justify-between items-center transition-all duration-300 ${isScrolled ? "h-16" : "h-20"}`}>
            <div className="flex items-center space-x-8">
              <button 
                onClick={() => navigate("/")} 
                className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
              >
                English Learner
              </button>
              <div className="hidden md:flex space-x-6">
                <button
                  onClick={() => navigate("/")}
                  className={`font-medium transition-colors ${
                    isScrolled
                      ? "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                      : "text-white drop-shadow-lg hover:text-blue-200"
                  }`}
                >
                  {t("home.navigation.home")}
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  className={`font-medium transition-colors ${
                    isScrolled
                      ? "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                      : "text-white drop-shadow-lg hover:text-blue-200"
                  }`}
                >
                  Dashboard
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {user === null ? (
                <ButtonCommon 
                  onClick={() => navigate("/auth")} 
                  variant="submit" 
                  size="md" 
                  className={isScrolled ? "" : "shadow-lg"}
                >
                  {t("home.navigation.signup")}
                </ButtonCommon>
              ) : (
                <ButtonCommon 
                  onClick={() => navigate("/profile")} 
                  variant="submit" 
                  size="md" 
                  className={`${isScrolled ? "" : "shadow-lg"} bg-pink-400`}
                >
                  {user.profile?.lastName || "English"} {user.profile?.firstName || "Learner"}
                </ButtonCommon>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Gradient Background */}
      <section className="bg-gradient-to-b from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Learning Dashboard
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Choose a section to start your English learning journey
            </p>
          </div>

          {/* Section Cards */}
          <div className="grid grid-cols-5  gap-4 mb-8">
            {sectionCards.map((card) => (
              <button
                key={card.id}
                onClick={() => handleSectionClick(card.id)}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-left group"
              >
                <div className={`${card.bgColor} w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <div className={card.color}>
                    {card.icon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {card.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Section */}
      <section className="bg-white dark:bg-gray-900 py-12 -mt-px">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with Search and Write Button */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Articles
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {totalArticles > 0 ? `Showing ${articles.length} of ${totalArticles} articles` : 'No articles found'}
              </p>
            </div>
            
            <div className="flex gap-3">
              {user && (
                <ButtonCommon
                  onClick={() => navigate("/articles/my")}
                  variant="submit"
                  size="md"
                  icon={MdEdit}
                  iconPosition="left"
                >
                  Manage My Articles
                </ButtonCommon>
              )}
              {isManagerOrAdmin && (
                <ButtonCommon
                  onClick={handleWriteArticle}
                  variant="submit"
                  size="md"
                  icon={MdAdd}
                  iconPosition="left"
                >
                  Write Article
                </ButtonCommon>
              )}
            </div>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative max-w-md">
              <Input
                type="text"
                value={searchQuery}
                onChange={(value) => setSearchQuery(value)}
                placeholder="Search articles..."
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
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No articles found. {isManagerOrAdmin && "Try writing your first article!"}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {articles.map((article) => (
                  <button
                    key={article._id}
                    onClick={() => article._id && handleArticleClick(article._id)}
                    className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 text-left group border border-gray-200 dark:border-gray-700 overflow-hidden"
                  >
                    {/* Cover Image */}
                    {article.coverImage && (
                      <div className="w-full h-40 overflow-hidden">
                        <img
                          src={getImageUrl(article.coverImage)}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    
                    <div className="p-5">
                      {/* Category */}
                      {article.categories && article.categories.length > 0 && (
                        <div className="mb-3">
                          <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                            {article.categories[0].charAt(0).toUpperCase() + article.categories[0].slice(1)}
                          </span>
                        </div>
                      )}
                      
                      {/* Title */}
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {article.title}
                      </h3>
                      
                      {/* Excerpt */}
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                        {article.excerpt || article.content.substring(0, 100).replace(/<[^>]*>/g, '') + '...'}
                      </p>
                      
                      {/* Author and Date */}
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>
                          {article.author?.firstName && article.author?.lastName
                            ? `${article.author.firstName} ${article.author.lastName}`
                            : article.author?.firstName || article.author?.email || 'Unknown Author'}
                        </span>
                        <span>
                          {new Date(article.createdAt || '').toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </button>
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
                      // Show first page, last page, current page, and pages around current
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
      </section>
    </div>
  );
}
