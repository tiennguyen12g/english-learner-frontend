import React from 'react';
import { MdClose, MdVolumeUp, MdEdit, MdDelete, MdPushPin } from 'react-icons/md';
import type { Vocabulary } from '@/apis/vocabulary.api';
import { getImageUrl } from '@/utils/imageUrl';

interface VocabularyDetailModalProps {
  vocabulary: Vocabulary | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  showTranslation: boolean;
}

/**
 * Vocabulary Detail Modal
 * Shows full details of a vocabulary word in a centered modal
 */
export default function VocabularyDetailModal({
  vocabulary,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  showTranslation,
}: VocabularyDetailModalProps) {
  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle keyboard events
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSpeak = () => {
    if (vocabulary && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(vocabulary.word);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isOpen || !vocabulary) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              aria-label="Close"
            >
              <MdClose className="w-6 h-6" />
            </button>
            <div className="flex gap-5 align-middle">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {vocabulary.word}           
                {/* Phonetic */}
  
              </h2>
                        {vocabulary.phonetic && (
              <div>
                <p className="h-full text-lg text-gray-500 dark:text-gray-400 italic flex align-middle mt-1">
                  /{vocabulary.phonetic}/
                </p>
              </div>
            )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSpeak();
              }}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors"
              aria-label="Pronounce"
            >
              <MdVolumeUp className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(vocabulary._id!);
              }}
              className={`p-2 rounded-full transition-colors ${
                vocabulary.isPinned
                  ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
              }`}
              aria-label={vocabulary.isPinned ? 'Unpin' : 'Pin'}
            >
              <MdPushPin className={`w-5 h-5 ${vocabulary.isPinned ? '' : 'rotate-[-45deg]'}`} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(vocabulary._id!);
              }}
              className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
              aria-label="Edit"
            >
              <MdEdit className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('Are you sure you want to delete this vocabulary?')) {
                  onDelete(vocabulary._id!);
                  onClose();
                }
              }}
              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
              aria-label="Delete"
            >
              <MdDelete className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">

                    {/* Image */}
          {vocabulary.imageUrl && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Image
              </h3>
              <img
                src={getImageUrl(vocabulary.imageUrl)}
                alt={vocabulary.word}
                className="max-w-full h-auto rounded-lg"
              />
            </div>
          )}

          {/* Common Meaning */}
          {vocabulary.commonMeaning && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400 mb-2">
                Common Meaning:
              </p>
              <p className="text-gray-900 dark:text-white">
                {vocabulary.commonMeaning}
              </p>
            </div>
          )}

          {/* Meaning Groups */}
          {vocabulary.meaningGroups && vocabulary.meaningGroups.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Meanings</h3>
              {vocabulary.meaningGroups.map((group, groupIndex) => (
                <div
                  key={groupIndex}
                  className="border-l-4 border-blue-500 pl-4 py-2 space-y-3"
                >
                  {/* Word Type */}
                  {group.wordType && group.wordType.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {group.wordType.map((type, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 text-sm font-medium rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Meaning */}
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      {group.meaning}
                    </p>
                    {group.translation && (showTranslation || vocabulary.showTranslation) && (
                      <p className="text-gray-600 dark:text-gray-400 italic">
                        {group.translation}
                      </p>
                    )}
                  </div>

                  {/* Examples */}
                  {group.examples && group.examples.length > 0 && (
                    <div className="ml-4 space-y-2">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Examples:
                      </p>
                      {group.examples.map((example, exampleIndex) => (
                        <div key={exampleIndex} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                          <p className="text-gray-900 dark:text-white italic mb-1">
                            "{example.sentence}"
                          </p>
                          {example.translation && (showTranslation || example.showTranslation) && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {example.translation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Synonyms */}
          {vocabulary.synonyms && vocabulary.synonyms.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Synonyms
              </h3>
              <div className="flex flex-wrap gap-2">
                {vocabulary.synonyms.map((synonym, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 text-sm"
                  >
                    {synonym}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {(vocabulary.tags?.themes && vocabulary.tags.themes.length > 0) ||
          (vocabulary.tags?.actions && vocabulary.tags.actions.length > 0) ? (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Tags
              </h3>
              <div className="space-y-2">
                {vocabulary.tags?.themes && vocabulary.tags.themes.length > 0 && (
                  <div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Themes:{' '}
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {vocabulary.tags.themes.map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {vocabulary.tags?.actions && vocabulary.tags.actions.length > 0 && (
                  <div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Actions:{' '}
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {vocabulary.tags.actions.map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}



          {/* Difficulty */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Difficulty Level: {vocabulary.difficulty}/10
            </h3>
            <div className="flex gap-1">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className={`h-3 flex-1 rounded ${
                    i < vocabulary.difficulty
                      ? 'bg-blue-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Notes */}
          {vocabulary.notes && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Notes
              </h3>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {vocabulary.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

