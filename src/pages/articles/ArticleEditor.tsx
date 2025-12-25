import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ButtonCommon, Input, SelectGray } from "@tnbt/react-favorit-style";
import { useAuthStore } from "@/state/zustand";
import { createArticle, updateArticle, getArticleById } from "@/apis/article.api";
import { uploadArticleImage } from "@/apis/upload.api";
import type { Article, CreateArticleRequest, UpdateArticleRequest, QueryArticlesRequest, ArticleListResponse, ResponseDataOutput } from "@/types/api.types";
import { getImageUrl } from "@/utils/imageUrl";
import { useToastSeri } from "@/hooks/useToastSeri";
import QuillEditorUsage from "@/components/quill-editor-package/QuillEditorUsage";
import { QuillEditorTNBT_DefaultCss, type QuillEditorRef } from "@tnbt/quill-editor";
import { MdArrowBack, MdSave, MdCancel, MdImage, MdClose } from "react-icons/md";
// import { QuillEditorTNBT, QuillEditorTNBT_DefaultCss , type QuillEditorRef } from "@tnbt/quill-editor"
import { processImagesInContent } from "../../utils/imageProcessor";
export default function ArticleEditor() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { successToast, errorToast } = useToastSeri();
  const editorRef = useRef<QuillEditorRef>(null);

  const isEditMode = !!id;
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    category: "" as "vocabulary" | "speaking" | "reading" | "writing" | "listening" | "",
    tags: "",
    content: "",
    coverImage: "",
    isPublic: true, // Default to public
  });

  const [coverImagePreview, setCoverImagePreview] = useState<string>("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [errors, setErrors] = useState<{
    title?: string;
    content?: string;
    category?: string;
  }>({});

  // Load article if editing
  useEffect(() => {
    if (isEditMode && id) {
      loadArticle(id);
    }
  }, [id, isEditMode]);

  const loadArticle = async (articleId: string) => {
    setIsLoading(true);
    try {
      const response = await getArticleById(articleId);
      if (response.status === "Success" && response.result) {
        const article = response.result as any;
        setFormData({
          title: article.title || "",
          excerpt: article.excerpt || "",
          category: article.categories?.[0] || "",
          tags: article.tags?.join(", ") || "",
          content: article.content || "",
          coverImage: article.coverImage || "",
          isPublic: article.isPublic !== undefined ? article.isPublic : true,
        });
        setCoverImagePreview(article.coverImage || "");
        // Set editor content
        if (editorRef.current) {
          editorRef.current.setContent(article.content || "");
        }
      }
    } catch (error) {
      console.error("Error loading article:", error);
      errorToast("Error", "Failed to load article");
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { title?: string; content?: string; category?: string } = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    // Check content from formData (updated via onChange callback)
    // Strip HTML tags to check if there's actual text content
    const contentText = formData.content
      ? formData.content.replace(/<[^>]*>/g, "").trim() // Strip HTML tags
      : "";

    if (!contentText) {
      newErrors.content = "Content is required";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (publish: boolean = false) => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      // Get content from formData (updated via onChange callback)
      const content = formData.content || "";

      // Strip HTML tags to check if there's actual text content
      const textContent = content.replace(/<[^>]*>/g, "").trim();
      if (!textContent || textContent === "") {
        setErrors({ content: "Content is required" });
        setIsSaving(false);
        return;
      }

      // Also check for empty HTML content
      if (content.trim() === "" || content === "<p><br></p>" || content === "<p></p>") {
        setErrors({ content: "Content is required" });
        setIsSaving(false);
        return;
      }

      const tagsArray = formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      // Convert single category to categories array (backend expects categories array)
      const categories = formData.category ? [formData.category] : undefined;

      const articleData: CreateArticleRequest = {
        title: formData.title,
        content: content,
        excerpt: formData.excerpt || undefined,
        categories: categories, // Use categories array (backend expects this)
        tags: tagsArray.length > 0 ? tagsArray : undefined,
        coverImage: formData.coverImage || undefined,
        isPublic: formData.isPublic,
      };

      console.log("🔵 [ArticleEditor] Saving article data:", {
        ...articleData,
        content: content.substring(0, 100) + "...", // Log first 100 chars only
      });

      let response;
      if (isEditMode && id) {
        response = await updateArticle(id, articleData);
      } else {
        response = await createArticle(articleData);
      }

      if (response.status === "Success") {
        successToast("Success", isEditMode ? "Article updated successfully" : "Article created successfully");
        navigate("/dashboard");
      } else {
        const errorResult = response.result as any;
        const errorMsg = errorResult?.errorMessage || errorResult?.message || "Failed to save article";
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      console.error("❌ [ArticleEditor] Error saving article:", error);
      console.error("❌ [ArticleEditor] Error details:", {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        stack: error?.stack,
      });

      // Extract detailed error message
      const errorMessage =
        error?.response?.data?.result?.errorMessage ||
        error?.response?.data?.result?.message ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to save article. Please try again.";
      errorToast("Error", errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Are you sure you want to cancel? Unsaved changes will be lost.")) {
      navigate("/dashboard");
    }
  };

  const handleContentChange = (content: string) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      errorToast("Error", "Image size must be less than 5MB");
      return;
    }

    // Validate file type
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
          setFormData((prev) => ({ ...prev, coverImage: result.url }));
          setCoverImagePreview(result.url);
          successToast("Success", "Cover image uploaded successfully");
        } else {
          throw new Error("Invalid response format");
        }
      } else {
        throw new Error("Failed to upload image");
      }
    } catch (error: any) {
      console.error("Error uploading image:", error);
      const errorMessage =
        error?.response?.data?.result?.errorMessage || error?.response?.data?.message || error?.message || "Failed to upload image. Please try again.";
      errorToast("Error", errorMessage);
    } finally {
      setIsUploadingImage(false);
      // Reset input
      e.target.value = "";
    }
  };

  // Check if user has permission
  const isManagerOrAdmin = user?.role === "manager" || user?.role === "admin";

  useEffect(() => {
    if (!isManagerOrAdmin) {
      errorToast("Access Denied", "You don't have permission to create/edit articles");
      navigate("/dashboard");
    }
  }, [isManagerOrAdmin, navigate, errorToast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">Loading article...</div>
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
                <MdArrowBack className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{isEditMode ? "Edit Article" : "Write Article"}</h1>
            </div>
            <div className="flex items-center space-x-3">
              <ButtonCommon variant="cancel" onClick={handleCancel} icon={MdCancel} iconPosition="left" disabled={isSaving}>
                Cancel
              </ButtonCommon>
              <ButtonCommon variant="submit" onClick={() => handleSave(false)} icon={MdSave} iconPosition="left" disabled={isSaving}>
                {isSaving ? "Saving..." : isEditMode ? "Update" : "Save Draft"}
              </ButtonCommon>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={formData.title}
              onChange={(value) => setFormData((prev) => ({ ...prev, title: value }))}
              placeholder="Enter article title..."
              fullWidth
              size="md"
              error={errors.title}
            />
          </div>

          {/* Cover Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Cover Image {!formData.coverImage && <span className="text-red-500">*</span>}
            </label>
            {coverImagePreview ? (
              <div className="relative">
                <img src={getImageUrl(coverImagePreview)} alt="Cover preview" className="w-full h-64 object-cover rounded-lg border border-gray-200 dark:border-gray-600" />
                <button
                  type="button"
                  onClick={() => {
                    setCoverImagePreview("");
                    setFormData((prev) => ({ ...prev, coverImage: "" }));
                  }}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  aria-label="Remove image"
                >
                  <MdClose className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="cover-image-upload"
                  disabled={isUploadingImage}
                />
                <label htmlFor="cover-image-upload" className="flex flex-col items-center justify-center cursor-pointer">
                  <MdImage className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">{isUploadingImage ? "Uploading..." : "Click to upload cover image"}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">JPEG, PNG, GIF, or WebP (max 5MB)</p>
                </label>
              </div>
            )}
          </div>

          {/* Category and Author */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <SelectGray
                value={formData.category}
                onChange={(value) => setFormData((prev) => ({ ...prev, category: value as any }))}
                options={[
                  { key: "", label: "Select category..." },
                  { key: "general", label: "General" },
                  { key: "vocabulary", label: "Vocabulary" },
                  { key: "speaking", label: "Speaking" },
                  { key: "reading", label: "Reading" },
                  { key: "writing", label: "Writing" },
                  { key: "listening", label: "Listening" },
                ]}
                className="w-full"
              />
              {errors.category && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.category}</p>}
            </div>
          {/* Visibility Toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Visibility
            </label>
            <SelectGray
              value={formData.isPublic ? "public" : "private"}
              onChange={(value) => setFormData((prev) => ({ ...prev, isPublic: value === "public" }))}
              options={[
                { key: "public", label: "Public (Visible to everyone)" },
                { key: "private", label: "Private (Only visible to you)" },
              ]}
              className="w-full"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {formData.isPublic 
                ? "This article will be visible to all users on the dashboard" 
                : "This article will only be visible to you in your articles page"}
            </p>
          </div>
            {/* Author */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Author</label>
              <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  {user?.profile?.firstName && user?.profile?.lastName
                    ? `${user.profile.firstName} ${user.profile.lastName}`
                    : user?.profile?.firstName || user?.email || "Unknown"}
                </p>
              </div>
            </div>
          </div>
          {/* Excerpt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Excerpt (Optional)</label>
            <Input
              type="text"
              value={formData.excerpt}
              onChange={(value) => setFormData((prev) => ({ ...prev, excerpt: value }))}
              placeholder="Brief description of the article..."
              fullWidth
              size="md"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tags (Optional)</label>
            <Input
              type="text"
              value={formData.tags}
              onChange={(value) => setFormData((prev) => ({ ...prev, tags: value }))}
              placeholder="Enter tags separated by commas (e.g., grammar, beginner, tips)"
              fullWidth
              size="md"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Separate multiple tags with commas</p>
          </div>



          {/* Content Editor */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content <span className="text-red-500">*</span>
            </label>
            <QuillEditorUsage
              initialContent={formData.content}
              onChange={handleContentChange}
              editorRef={editorRef as React.RefObject<QuillEditorRef | null>}
            />
            {errors.content && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.content}</p>}
          </div>

          {/* Save Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <ButtonCommon variant="cancel" onClick={handleCancel} disabled={isSaving}>
              Cancel
            </ButtonCommon>
            <ButtonCommon variant="submit" onClick={() => handleSave(false)} disabled={isSaving}>
              {isSaving ? "Saving..." : isEditMode ? "Update Article" : "Save Draft"}
            </ButtonCommon>
          </div>
        </div>
      </div>
    </div>
  );
}
