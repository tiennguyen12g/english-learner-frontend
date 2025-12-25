import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ButtonCommon, Input } from "@tnbt/react-favorit-style";
import { MdAdd, MdSearch, MdPushPin, MdEdit, MdDelete, MdChevronLeft, MdChevronRight, MdVolumeUp, MdHome, MdDashboard, MdPerson } from "react-icons/md";
import { useVocabularies, usePinnedVocabularies, useTogglePinVocabularyMutation, useDeleteVocabularyMutation } from "@/state/queries/vocabulary.query";
import type { Vocabulary } from "@/apis/vocabulary.api";
import VocabularyDetailModal from "@/components/ui/VocabularyDetailModal";
import { useAuthStore } from "@/state/zustand";

/**
 * Vocabulary Flash Card Component
 */
interface VocabularyCardProps {
  vocabulary: Vocabulary;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  showTranslation: boolean;
  onViewDetail: () => void;
}

const VocabularyCard: React.FC<VocabularyCardProps> = ({ vocabulary, onEdit, onDelete, onTogglePin, showTranslation, onViewDetail }) => {
  const handleSpeak = () => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(vocabulary.word);
      utterance.lang = "en-US";
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      className="relative bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer"
      onClick={onViewDetail}
    >
      {/* Action Buttons */}
      <div className="absolute top-2 right-2 flex gap-1 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(vocabulary._id!);
          }}
          className=" text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
          aria-label="Edit"
        >
          <MdEdit className="w-5 h-5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm("Are you sure you want to delete this vocabulary?")) {
              onDelete(vocabulary._id!);
            }
          }}
          className=" text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
          aria-label="Delete"
        >
          <MdDelete className="w-5 h-5" />
        </button>
        {/* Pin Icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(vocabulary._id!);
          }}
          className={` rounded-full transition-colors z-10 ${
            vocabulary.isPinned
              ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20"
              : "text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
          }`}
          aria-label={vocabulary.isPinned ? "Unpin" : "Pin"}
        >
          <MdPushPin className={`w-5 h-5 ${vocabulary.isPinned ? "" : "rotate-[-45deg]"}`} />
        </button>
      </div>

      {/* Card Content */}
      <div className="p-6 min-h-[200px] flex flex-col">
        {/* Word and Phonetic */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{vocabulary.word}</h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSpeak();
              }}
              className="p-1 text-gray-500 hover:text-blue-600 transition-colors"
              aria-label="Pronounce"
            >
              <MdVolumeUp className="w-5 h-5" />
            </button>
          </div>
          {vocabulary.phonetic && <p className="text-sm text-gray-500 dark:text-gray-400 italic">/{vocabulary.phonetic}/</p>}
        </div>

        {/* Common Meaning */}
        {vocabulary.commonMeaning && (
          <div className="mb-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-200 dark:border-yellow-800">
            <p className="text-xs font-semibold text-yellow-700 dark:text-yellow-400 mb-1">Common Meaning:</p>
            <p className="text-gray-700 dark:text-gray-300 text-sm">{vocabulary.commonMeaning}</p>
          </div>
        )}

        {/* Meaning Groups - Show only first meaning on card */}
        <div className="flex-1 mb-4">
          {vocabulary.meaningGroups && vocabulary.meaningGroups.length > 0 ? (
            <div>
              {vocabulary.meaningGroups[0].wordType && vocabulary.meaningGroups[0].wordType.length > 0 && (
                <div className="mb-2">
                  <div className="flex flex-wrap gap-1">
                    {vocabulary.meaningGroups[0].wordType.map((type, index) => (
                      <span key={index} className="px-2 py-1 text-xs font-medium rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-gray-700 dark:text-gray-300 text-lg">{vocabulary.meaningGroups[0].meaning}</p>
              {vocabulary.meaningGroups[0].translation && showTranslation && (
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 italic">{vocabulary.meaningGroups[0].translation}</p>
              )}
              {vocabulary.meaningGroups.length > 1 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  +{vocabulary.meaningGroups.length - 1} more meaning{vocabulary.meaningGroups.length > 2 ? "s" : ""} • Click to view all
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-sm italic">No meanings defined</p>
          )}
        </div>

        {/* Difficulty and Tags */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <span>Difficulty: </span>
            <div className="flex gap-0.5">
              {[...Array(10)].map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full ${i < vocabulary.difficulty ? "bg-blue-500" : "bg-gray-300 dark:bg-gray-600"}`} />
              ))}
            </div>
          </div>
          {vocabulary.tags?.themes && vocabulary.tags.themes.length > 0 && (
            <div className="flex gap-1">
              {vocabulary.tags.themes.slice(0, 2).map((tag, index) => (
                <span key={index} className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Pinned Words Section
 */
interface PinnedWordsProps {
  vocabularies: Vocabulary[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  showTranslation: boolean;
  onViewDetail: (vocabulary: Vocabulary) => void;
}

const PinnedWords: React.FC<PinnedWordsProps> = ({ vocabularies, onEdit, onDelete, onTogglePin, showTranslation, onViewDetail }) => {
  if (vocabularies.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <MdPushPin className="w-5 h-5 text-yellow-500" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Pinned Words</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">({vocabularies.length})</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {vocabularies.map((vocab) => (
          <VocabularyCard
            key={vocab._id}
            vocabulary={vocab}
            onEdit={onEdit}
            onDelete={onDelete}
            onTogglePin={onTogglePin}
            showTranslation={showTranslation}
            onViewDetail={() => onViewDetail(vocab)}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Main Vocabulary List Page
 */
export default function VocabularyList() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  // const { successToast, errorToast } = useToastSeri();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedVocabulary, setSelectedVocabulary] = useState<Vocabulary | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const limit = 30;

  // Fetch vocabularies
  const { data: vocabulariesData, isLoading } = useVocabularies({
    page: currentPage,
    limit,
    search: searchQuery || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // Fetch pinned vocabularies
  const { data: pinnedVocabulariesData } = usePinnedVocabularies();

  // Type guard to check if data is valid VocabularyListResponse
  const vocabulariesList = vocabulariesData && "vocabularies" in vocabulariesData ? vocabulariesData : null;

  // Type guard to check if pinned vocabularies is valid array
  const pinnedVocabularies = pinnedVocabulariesData && Array.isArray(pinnedVocabulariesData) ? pinnedVocabulariesData : [];

  // Mutations
  const togglePinMutation = useTogglePinVocabularyMutation();
  const deleteMutation = useDeleteVocabularyMutation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleEdit = (id: string) => {
    navigate(`/vocabulary/${id}/edit`);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (error) {
      console.error("Error deleting vocabulary:", error);
    }
  };

  const handleTogglePin = async (id: string) => {
    try {
      await togglePinMutation.mutateAsync(id);
    } catch (error) {
      console.error("Error toggling pin:", error);
    }
  };

  const handlePageChange = (newPage: number) => {
    const totalPages = vocabulariesList?.totalPages || 1;
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleViewDetail = (vocabulary: Vocabulary) => {
    setSelectedVocabulary(vocabulary);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedVocabulary(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 w-[calc(100vw-8px)]">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-6">
              <button
                onClick={() => navigate("/")}
                className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
              >
                English Learner
              </button>
              <div className=" md:flex items-center space-x-4">
                <button
                  onClick={() => navigate("/")}
                  className="flex items-center gap-2 px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <MdHome className="w-5 h-5" />
                  <span>Home</span>
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="flex items-center gap-2 px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <MdDashboard className="w-5 h-5" />
                  <span>Dashboard</span>
                </button>
                <button
                  onClick={() => navigate("/vocabulary")}
                  className="flex items-center gap-2 px-3 py-2 text-blue-600 dark:text-blue-400 font-medium"
                >
                  <MdSearch className="w-5 h-5" />
                  <span>Vocabulary</span>
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <button
                  onClick={() => navigate("/profile")}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <MdPerson className="w-5 h-5" />
                  <span className="hidden sm:inline">
                    {user.profile?.lastName || ""} {user.profile?.firstName || ""}
                  </span>
                </button>
              ) : (
                <ButtonCommon onClick={() => navigate("/auth")} variant="submit" size="md">
                  Sign In
                </ButtonCommon>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">My Vocabulary</h1>
            <ButtonCommon onClick={() => navigate("/vocabulary/new")} variant="submit" icon={MdAdd} iconPosition="left">
              Add New Word
            </ButtonCommon>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Search words, meanings, or translations..."
                  value={searchQuery}
                  onChange={(value) => setSearchQuery(value as string)}
                  leftIcon={MdSearch}
                  showClearButton
                />
              </div>
              <ButtonCommon type="submit" variant="submit">
                Search
              </ButtonCommon>
            </div>
          </form>

          {/* Toggle Translation Button */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showTranslation"
              checked={showTranslation}
              onChange={(e) => setShowTranslation(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="showTranslation" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              Show translations
            </label>
          </div>
        </div>

        {/* Pinned Words Section */}
        {pinnedVocabularies.length > 0 && (
          <PinnedWords
            vocabularies={pinnedVocabularies as Vocabulary[]}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onTogglePin={handleTogglePin}
            showTranslation={showTranslation}
            onViewDetail={handleViewDetail}
          />
        )}

        {/* All Words Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            All Words
            {vocabulariesList && <span className="text-lg font-normal text-gray-500 dark:text-gray-400 ml-2">({vocabulariesList.total} words)</span>}
          </h2>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-600 dark:text-gray-400">Loading vocabularies...</div>
          </div>
        )}

        {/* Vocabulary Cards Grid */}
        {!isLoading && vocabulariesList && (
          <>
            {vocabulariesList.vocabularies.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400 mb-4">No vocabularies found. Start adding words to build your vocabulary!</p>
                <ButtonCommon onClick={() => navigate("/vocabulary/new")} variant="submit" icon={MdAdd} iconPosition="left">
                  Add Your First Word
                </ButtonCommon>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                  {vocabulariesList.vocabularies.map((vocab) => (
                    <VocabularyCard
                      key={vocab._id}
                      vocabulary={vocab}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onTogglePin={handleTogglePin}
                      showTranslation={showTranslation}
                      onViewDetail={() => handleViewDetail(vocab)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {vocabulariesList.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <MdChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="px-4 py-2 text-gray-700 dark:text-gray-300">
                      Page {currentPage} of {vocabulariesList.totalPages}
                    </span>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === vocabulariesList.totalPages}
                      className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <MdChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Vocabulary Detail Modal */}
        <VocabularyDetailModal
          vocabulary={selectedVocabulary}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onEdit={(id) => {
            handleCloseModal();
            handleEdit(id);
          }}
          onDelete={handleDelete}
          onTogglePin={handleTogglePin}
          showTranslation={showTranslation}
        />
      </div>
    </div>
  );
}
