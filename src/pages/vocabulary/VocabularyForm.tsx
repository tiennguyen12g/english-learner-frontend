import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ButtonCommon, Input, SelectGray } from "@tnbt/react-favorit-style";
import { 
  MdArrowBack, 
  MdSave, 
  MdCancel, 
  MdImage, 
  MdClose, 
  MdAdd,
  MdDelete
} from "react-icons/md";
import { useVocabulary, useCreateVocabularyMutation, useUpdateVocabularyMutation } from "@/state/queries/vocabulary.query";
import { uploadArticleImage } from "@/apis/upload.api";
import { getImageUrl } from "@/utils/imageUrl";
import { useToastSeri } from "@/hooks/useToastSeri";
import type { CreateVocabularyRequest, UpdateVocabularyRequest, Vocabulary, MeaningGroup, Example } from "@/apis/vocabulary.api";

/**
 * Predefined theme tags (can be extended)
 */
const PREDEFINED_THEMES = [
  "common", 'house', 'work', 'technology', 'food', 'travel', 'health', 'education',
  'sports', 'entertainment', 'nature', 'business', 'science', 'art', 'music'
];

/**
 * Meaning Group Component
 */
interface MeaningGroupBoxProps {
  group: MeaningGroup;
  index: number;
  onChange: (group: MeaningGroup) => void;
  onRemove: () => void;
  showTranslation: boolean;
}

const MeaningGroupBox: React.FC<MeaningGroupBoxProps> = ({
  group,
  index,
  onChange,
  onRemove,
  showTranslation,
}) => {
  const [newWordType, setNewWordType] = useState("");
  const [newExample, setNewExample] = useState<Example>({ sentence: "", translation: "", showTranslation: false });

  const addWordType = () => {
    if (newWordType.trim() && !group.wordType?.includes(newWordType.trim())) {
      onChange({
        ...group,
        wordType: [...(group.wordType || []), newWordType.trim()],
      });
      setNewWordType("");
    }
  };

  const removeWordType = (typeToRemove: string) => {
    onChange({
      ...group,
      wordType: group.wordType?.filter((t) => t !== typeToRemove) || [],
    });
  };

  const addExample = () => {
    if (newExample.sentence.trim()) {
      onChange({
        ...group,
        examples: [...(group.examples || []), { ...newExample }],
      });
      setNewExample({ sentence: "", translation: "", showTranslation: false });
    }
  };

  const removeExample = (exampleIndex: number) => {
    onChange({
      ...group,
      examples: group.examples?.filter((_, i) => i !== exampleIndex) || [],
    });
  };

  return (
    <div className="border-2 border-blue-200 dark:border-blue-800 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Meaning Group {index + 1}
        </h3>
        <button
          onClick={onRemove}
          className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
          aria-label="Remove meaning group"
        >
          <MdDelete className="w-5 h-5" />
        </button>
      </div>

      {/* Word Type */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Word Type
        </label>
        <div className="flex gap-2 mb-2">
          <Input
            value={newWordType}
            onChange={(value) => setNewWordType(value as string)}
            placeholder="e.g., noun, verb, adjective"
            onKeyDown={(e: any) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addWordType();
              }
            }}
            className="flex-1"
          />
          <ButtonCommon onClick={addWordType} icon={MdAdd} variant="submit" size="sm">
            Add
          </ButtonCommon>
        </div>
        {group.wordType && group.wordType.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {group.wordType.map((type, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-sm"
              >
                {type}
                <button
                  onClick={() => removeWordType(type)}
                  className="hover:text-blue-900 dark:hover:text-blue-100"
                >
                  <MdClose className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* English Meaning */}
      <div className="mb-4">
        <Input
          label="English Meaning *"
          value={group.meaning}
          onChange={(value) => onChange({ ...group, meaning: value as string })}
          placeholder="Enter the meaning in English"
          fullWidth
          required
        />
      </div>

      {/* Translation */}
      <div className="mb-4">
        <Input
          label="Translation (Your Language)"
          value={group.translation || ""}
          onChange={(value) => onChange({ ...group, translation: value as string })}
          placeholder="Enter translation in your native language"
          fullWidth
        />
      </div>

      {/* Examples */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Examples
        </label>
        <div className="space-y-3 mb-3">
          <Input
            value={newExample.sentence}
            onChange={(value) => setNewExample((prev) => ({ ...prev, sentence: value as string }))}
            placeholder="Example sentence in English"
            fullWidth
            onKeyDown={(e: any) => {
              if (e.key === "Enter" && e.ctrlKey) {
                e.preventDefault();
                addExample();
              }
            }}
          />
          <Input
            value={newExample.translation}
            onChange={(value) => setNewExample((prev) => ({ ...prev, translation: value as string }))}
            placeholder="Translation (optional)"
            fullWidth
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id={`showExampleTranslation-${index}`}
              checked={newExample.showTranslation}
              onChange={(e) => setNewExample((prev) => ({ ...prev, showTranslation: e.target.checked }))}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label
              htmlFor={`showExampleTranslation-${index}`}
              className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
            >
              Show translation for this example
            </label>
            <ButtonCommon onClick={addExample} icon={MdAdd} variant="submit" size="sm" className="ml-auto">
              Add Example
            </ButtonCommon>
          </div>
        </div>
        {group.examples && group.examples.length > 0 && (
          <div className="space-y-2">
            {group.examples.map((example, exampleIndex) => (
              <div
                key={exampleIndex}
                className="p-3 bg-white dark:bg-gray-700 rounded-lg flex items-start justify-between"
              >
                <div className="flex-1">
                  <p className="text-gray-900 dark:text-white font-medium">{example.sentence}</p>
                  {example.translation && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {example.translation}
                    </p>
                  )}
                  {example.showTranslation && (
                    <span className="text-xs text-blue-600 dark:text-blue-400 mt-1 inline-block">
                      (Translation shown)
                    </span>
                  )}
                </div>
                <button
                  onClick={() => removeExample(exampleIndex)}
                  className="ml-2 p-1 text-red-600 hover:text-red-700"
                >
                  <MdDelete className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default function VocabularyForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { successToast, errorToast } = useToastSeri();
  const isEditMode = !!id;

  // Form state
  const [formData, setFormData] = useState<CreateVocabularyRequest>({
    word: "",
    phonetic: "",
    commonMeaning: "",
    meaningGroups: [],
    tags: {
      themes: [],
      actions: [],
    },
    imageUrl: "",
    synonyms: [],
    showTranslation: false,
    difficulty: 5,
    notes: "",
    isPinned: false,
  });

  const [imagePreview, setImagePreview] = useState<string>("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Temporary input states for adding items
  const [newThemeTag, setNewThemeTag] = useState("");
  const [newActionTag, setNewActionTag] = useState("");
  const [newSynonym, setNewSynonym] = useState("");

  // Mutations
  const createMutation = useCreateVocabularyMutation();
  const updateMutation = useUpdateVocabularyMutation();

  // Load vocabulary if editing
  const { data: vocabulary, isLoading: isLoadingVocabulary } = useVocabulary(id);

  useEffect(() => {
    if (isEditMode && vocabulary && '_id' in vocabulary) {
      // Type guard: check if vocabulary is actually a Vocabulary object
      const vocab = vocabulary as Vocabulary;
      setFormData({
        word: vocab.word || "",
        phonetic: vocab.phonetic || "",
        commonMeaning: vocab.commonMeaning || "",
        meaningGroups: vocab.meaningGroups || [],
        tags: vocab.tags || { themes: [], actions: [] },
        imageUrl: vocab.imageUrl || "",
        synonyms: vocab.synonyms || [],
        showTranslation: vocab.showTranslation || false,
        difficulty: vocab.difficulty || 5,
        notes: vocab.notes || "",
        isPinned: vocab.isPinned || false,
      });
      setImagePreview(vocab.imageUrl || "");
    }
  }, [vocabulary, isEditMode]);

  const validateForm = (): boolean => {
    if (!formData.word.trim()) {
      errorToast("Error", "Word is required");
      return false;
    }
    if (!formData.meaningGroups || formData.meaningGroups.length === 0) {
      errorToast("Error", "At least one meaning group is required");
      return false;
    }
    // Validate each meaning group
    for (let i = 0; i < formData.meaningGroups.length; i++) {
      const group = formData.meaningGroups[i];
      if (!group.meaning || !group.meaning.trim()) {
        errorToast("Error", `Meaning group ${i + 1}: English meaning is required`);
        return false;
      }
    }
    if (formData.difficulty < 1 || formData.difficulty > 10) {
      errorToast("Error", "Difficulty must be between 1 and 10");
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      if (isEditMode && id) {
        // Update mode
        const updateData: UpdateVocabularyRequest = {
          word: formData.word.trim(),
          phonetic: formData.phonetic?.trim() || undefined,
          commonMeaning: formData.commonMeaning?.trim() || undefined,
          meaningGroups: formData.meaningGroups && formData.meaningGroups.length > 0 
            ? formData.meaningGroups 
            : undefined,
          tags: {
            themes: formData.tags?.themes && formData.tags?.themes?.length > 0 ? formData.tags.themes : undefined,
            actions: formData.tags?.actions && formData.tags?.actions?.length > 0 ? formData.tags.actions : undefined,
          },
          imageUrl: formData.imageUrl || undefined,
          synonyms: formData.synonyms && formData.synonyms.length > 0 ? formData.synonyms : undefined,
          showTranslation: formData.showTranslation,
          difficulty: formData.difficulty,
          notes: formData.notes?.trim() || undefined,
          isPinned: formData.isPinned,
        };
        await updateMutation.mutateAsync({ id, data: updateData });
      } else {
        // Create mode
        const createData: CreateVocabularyRequest = {
          word: formData.word.trim(),
          phonetic: formData.phonetic?.trim() || undefined,
          commonMeaning: formData.commonMeaning?.trim() || undefined,
          meaningGroups: formData.meaningGroups && formData.meaningGroups.length > 0 
            ? formData.meaningGroups 
            : undefined,
          tags: {
            themes: formData.tags?.themes && formData.tags?.themes?.length > 0 ? formData.tags.themes : undefined,
            actions: formData.tags?.actions && formData.tags?.actions?.length > 0 ? formData.tags.actions : undefined,
          },
          imageUrl: formData.imageUrl || undefined,
          synonyms: formData.synonyms && formData.synonyms.length > 0 ? formData.synonyms : undefined,
          showTranslation: formData.showTranslation,
          difficulty: formData.difficulty,
          notes: formData.notes?.trim() || undefined,
          isPinned: formData.isPinned,
        };
        await createMutation.mutateAsync(createData);
      }

      navigate("/vocabulary");
    } catch (error: any) {
      console.error("Error saving vocabulary:", error);
      const errorMessage =
        error?.response?.data?.result?.errorMessage ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to save vocabulary";
      errorToast("Error", errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate("/vocabulary");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      errorToast("Error", "Image size must be less than 5MB");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      errorToast("Error", "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.");
      return;
    }

    setIsUploadingImage(true);
    try {
      const response = await uploadArticleImage(file);
      if (response.status === "Success" && response.result) {
        const result = Array.isArray(response.result) ? response.result[0] : response.result;
        if (result && typeof result === "object" && "url" in result) {
          setFormData((prev) => ({ ...prev, imageUrl: result.url }));
          setImagePreview(result.url);
          successToast("Success", "Image uploaded successfully");
        }
      }
    } catch (error: any) {
      console.error("Error uploading image:", error);
      errorToast("Error", "Failed to upload image");
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  // Add/Remove handlers
  const addMeaningGroup = () => {
    setFormData((prev) => ({
      ...prev,
      meaningGroups: [...(prev.meaningGroups || []), {
        wordType: [],
        meaning: "",
        translation: "",
        examples: [],
      }],
    }));
  };

  const updateMeaningGroup = (index: number, group: MeaningGroup) => {
    setFormData((prev) => {
      const newGroups = [...(prev.meaningGroups || [])];
      newGroups[index] = group;
      return { ...prev, meaningGroups: newGroups };
    });
  };

  const removeMeaningGroup = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      meaningGroups: prev.meaningGroups?.filter((_, i) => i !== index) || [],
    }));
  };

  const addThemeTag = (tag?: string) => {
    const tagToAdd = tag || newThemeTag.trim();
    if (tagToAdd && !formData.tags?.themes?.includes(tagToAdd)) {
      setFormData((prev) => ({
        ...prev,
        tags: {
          ...prev.tags,
          themes: [...(prev.tags?.themes || []), tagToAdd],
        },
      }));
      setNewThemeTag("");
    }
  };

  const removeThemeTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: {
        ...prev.tags,
        themes: prev.tags?.themes?.filter((t) => t !== tag) || [],
      },
    }));
  };

  const addActionTag = () => {
    if (newActionTag.trim() && !formData.tags?.actions?.includes(newActionTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: {
          ...prev.tags,
          actions: [...(prev.tags?.actions || []), newActionTag.trim()],
        },
      }));
      setNewActionTag("");
    }
  };

  const removeActionTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: {
        ...prev.tags,
        actions: prev.tags?.actions?.filter((t) => t !== tag) || [],
      },
    }));
  };

  const addSynonym = () => {
    if (newSynonym.trim() && !formData.synonyms?.includes(newSynonym.trim())) {
      setFormData((prev) => ({
        ...prev,
        synonyms: [...(prev.synonyms || []), newSynonym.trim()],
      }));
      setNewSynonym("");
    }
  };

  const removeSynonym = (synonym: string) => {
    setFormData((prev) => ({
      ...prev,
      synonyms: prev.synonyms?.filter((s) => s !== synonym) || [],
    }));
  };

  if (isLoadingVocabulary) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading vocabulary...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 w-[calc(100vw-8px)]">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleCancel}
                className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                aria-label="Go back"
              >
                <MdArrowBack className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {isEditMode ? "Edit Vocabulary" : "Add New Vocabulary"}
              </h1>
            </div>
            <div className="flex items-center space-x-3">
              <ButtonCommon
                variant="cancel"
                onClick={handleCancel}
                icon={MdCancel}
                iconPosition="left"
                disabled={isSaving}
              >
                Cancel
              </ButtonCommon>
              <ButtonCommon
                variant="submit"
                onClick={handleSave}
                icon={MdSave}
                iconPosition="left"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save"}
              </ButtonCommon>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Word */}
            <div>
              <Input
                label="Word / Phrase *"
                value={formData.word}
                onChange={(value) => setFormData((prev) => ({ ...prev, word: value as string }))}
                placeholder="Enter English word or phrase"
                fullWidth
                required
              />
            </div>
  
            {/* Phonetic */}
            <div>
              <Input
                label="Phonetic (IPA)"
                value={formData.phonetic || ""}
                onChange={(value) => setFormData((prev) => ({ ...prev, phonetic: value as string }))}
                placeholder="e.g., /wɜːrd/ for 'word'"
                fullWidth
              />
            </div>
          </div>

          {/* Common English Meaning */}
          <div>
            <Input
              label="Common English Meaning"
              value={formData.commonMeaning || ""}
              onChange={(value) => setFormData((prev) => ({ ...prev, commonMeaning: value as string }))}
              placeholder="The meaning that is often used (optional)"
              fullWidth
              helperText="This is the most common meaning of the word"
            />
          </div>

          {/* Meaning Groups */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Meaning Groups *
              </label>
              <ButtonCommon onClick={addMeaningGroup} icon={MdAdd} variant="submit" size="sm">
                Add Meaning Group
              </ButtonCommon>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Add multiple meaning groups for words with different meanings (e.g., "study" as verb vs noun)
            </p>
            {formData.meaningGroups && formData.meaningGroups.length > 0 ? (
              <div className="space-y-4">
                {formData.meaningGroups.map((group, index) => (
                  <MeaningGroupBox
                    key={index}
                    group={group}
                    index={index}
                    onChange={(updatedGroup) => updateMeaningGroup(index, updatedGroup)}
                    onRemove={() => removeMeaningGroup(index)}
                    showTranslation={formData.showTranslation ?? false}
                  />
                ))}
              </div>
            ) : (
              <div className=" text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  No meaning groups added yet. Click "Add Meaning Group" to get started.
                </p>
                <div className="flex justify-center">
                  <ButtonCommon onClick={addMeaningGroup} icon={MdAdd} variant="submit">
                    Add First Meaning Group
                  </ButtonCommon>
                </div>
              </div>
            )}
          </div>

          {/* Show Translation Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showTranslation"
              checked={formData.showTranslation}
              onChange={(e) => setFormData((prev) => ({ ...prev, showTranslation: e.target.checked }))}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="showTranslation" className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
              Show translations by default
            </label>
          </div>

          {/* Tags - Themes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Theme Tags
            </label>
            <div className="flex gap-2 mb-2">
              <SelectGray
                value={newThemeTag}
                onChange={(value) => setNewThemeTag(value as string)}
                options={PREDEFINED_THEMES.map((theme) => ({ key: theme, label: theme }))}
                placeHolder="Select or type a theme"
                className="flex-1"
              />
              <Input
                value={newThemeTag}
                onChange={(value) => setNewThemeTag(value as string)}
                placeholder="Or type custom theme"
                onKeyDown={(e: any) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addThemeTag();
                  }
                }}
                className="flex-1"
              />
              <ButtonCommon onClick={() => addThemeTag()} icon={MdAdd} variant="submit">
                Add
              </ButtonCommon>
            </div>
            {formData.tags?.themes && formData.tags.themes.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.themes.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-sm"
                  >
                    {tag}
                    <button
                      onClick={() => removeThemeTag(tag)}
                      className="hover:text-green-900 dark:hover:text-green-100"
                    >
                      <MdClose className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tags - Actions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Action Tags
            </label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newActionTag}
                onChange={(value) => setNewActionTag(value as string)}
                placeholder="e.g., cooking, reading, writing"
                onKeyDown={(e: any) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addActionTag();
                  }
                }}
                className="flex-1"
              />
              <ButtonCommon onClick={addActionTag} icon={MdAdd} variant="submit">
                Add
              </ButtonCommon>
            </div>
            {formData.tags?.actions && formData.tags.actions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.actions.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-sm"
                  >
                    {tag}
                    <button
                      onClick={() => removeActionTag(tag)}
                      className="hover:text-purple-900 dark:hover:text-purple-100"
                    >
                      <MdClose className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Synonyms */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Synonyms
            </label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newSynonym}
                onChange={(value) => setNewSynonym(value as string)}
                placeholder="Enter synonym"
                onKeyDown={(e: any) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSynonym();
                  }
                }}
                className="flex-1"
              />
              <ButtonCommon onClick={addSynonym} icon={MdAdd} variant="submit">
                Add
              </ButtonCommon>
            </div>
            {formData.synonyms && formData.synonyms.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.synonyms.map((synonym) => (
                  <span
                    key={synonym}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 text-sm"
                  >
                    {synonym}
                    <button
                      onClick={() => removeSynonym(synonym)}
                      className="hover:text-orange-900 dark:hover:text-orange-100"
                    >
                      <MdClose className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Difficulty Level: {formData.difficulty}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.difficulty}
              onChange={(e) => setFormData((prev) => ({ ...prev, difficulty: parseInt(e.target.value) }))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
            />
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>Easy (1)</span>
              <span>Medium (5)</span>
              <span>Hard (10)</span>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Image (Optional)
            </label>
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <MdImage className="w-5 h-5" />
                  <span>{isUploadingImage ? "Uploading..." : "Upload Image"}</span>
                </label>
              </div>
              {imagePreview && (
                <div className="relative">
                  <img
                    src={getImageUrl(imagePreview)}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => {
                      setImagePreview("");
                      setFormData((prev) => ({ ...prev, imageUrl: "" }));
                    }}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <MdClose className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes || ""}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any additional notes..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Pin Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPinned"
              checked={formData.isPinned}
              onChange={(e) => setFormData((prev) => ({ ...prev, isPinned: e.target.checked }))}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="isPinned" className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
              Pin this word (show at top of vocabulary list)
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
