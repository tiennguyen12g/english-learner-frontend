import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Input, ButtonCommon, SelectGray, ConfirmDelete, Notification } from "@tnbt/react-favorit-style";
import { useI18n } from "@/i18n";
import { useAuthStore } from "@/state/zustand";
import { useLogoutMutation } from "@/state/queries/auth.query";
import { useUpdateProfileMutation } from "@/state/queries/user.query";
import { useToastSeri } from "@/hooks/useToastSeri";
import type { NotificationPosition } from "@tnbt/react-favorit-style";
import { changeUserPassword, type ChangePasswordResponse } from "@/apis/user.api";
import { MdPerson, MdEmail, MdPhone, MdLock, MdDelete, MdDownload, MdLogout, MdArrowBack, MdChevronRight, MdSettings, MdSecurity, MdNotifications } from "react-icons/md";
import { FaUserCircle } from "react-icons/fa";
import { PiMapPinAreaFill } from "react-icons/pi";

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  language: string;
  theme: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  twoFactorAuth: boolean;
}

export default function Profile() {
  const { t, locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const { user, updateUser, clearAuth } = useAuthStore();
  const logoutMutation = useLogoutMutation();
  const updateProfileMutation = useUpdateProfileMutation();
  const { notificationToasts, successToast, errorToast, removeToast } = useToastSeri();
  const [currentView, setCurrentView] = useState<"overview" | "personal" | "account" | "preferences" | "privacy">("overview");
  const [isEditing, setIsEditing] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      navigate("/auth");
    }
  }, [user, navigate]);

  // Initialize form data from user store
  const [formData, setFormData] = useState<ProfileData>({
    firstName: user?.profile?.firstName || "",
    lastName: user?.profile?.lastName || "",
    email: user?.email || "",
    phone: user?.profile?.phoneNumber || "",
    address: user?.profile?.location || "",
    bio: user?.profile?.bio || "",
    language: locale || "en",
    theme: "system",
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    twoFactorAuth: false,
  });

  // Update form data when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.profile?.firstName || "",
        lastName: user.profile?.lastName || "",
        email: user.email || "",
        phone: user.profile?.phoneNumber || "",
        address: user.profile?.location || "",
        bio: user.profile?.bio || "",
        language: locale || "en",
        theme: "system",
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        twoFactorAuth: false,
      });
    }
  }, [user, locale]);

  // Password change state
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  // Delete account state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: string;
  }>({});

  const validatePersonalInfo = () => {
    const newErrors: { firstName?: string; lastName?: string; email?: string; phone?: string } = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = t("profile.validation.nameRequired");
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = t("profile.validation.nameRequired");
    }

    if (!formData.email) {
      newErrors.email = t("profile.validation.emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t("profile.validation.emailInvalid");
    }

    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = t("profile.validation.phoneInvalid");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswordChange = () => {
    const newErrors: {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    } = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = t("profile.validation.passwordRequired");
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = t("profile.validation.passwordRequired");
    } else if (passwordData.newPassword.length < 8) {
      newErrors.newPassword = t("profile.validation.passwordMinLength");
    }

    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = t("profile.validation.passwordRequired");
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = t("profile.validation.passwordsNotMatch");
    }

    setPasswordErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validatePersonalInfo()) {
      return; // Don't proceed if validation fails
    }
    
    if (!user) {
      errorToast("Error", "User not found. Please log in again.");
      return;
    }

    try {
      console.log("🔵 [handleSave] Starting profile save...");
      console.log("🔵 [handleSave] Form data:", formData);
      
      console.log("🔵 [handleSave] Calling API to update profile...");
      
      // Call API to update profile
      const response = await updateProfileMutation.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        bio: formData.bio,
        phoneNumber: formData.phone,
        location: formData.address,
      });
      
      console.log("🔵 [handleSave] API response:", response);
      
      // Check if update was successful
      // ResponseDataOutput format: { status: 'Success', result: User_Type, ... }
      if (response.status === 'Success' && response.result) {
        const updatedUser = response.result as any;
        
        // Update local store with the response data
        updateUser({
          email: updatedUser.email || formData.email,
          profile: {
            firstName: updatedUser.profile?.firstName || formData.firstName,
            lastName: updatedUser.profile?.lastName || formData.lastName,
            bio: updatedUser.profile?.bio || formData.bio,
            phoneNumber: updatedUser.profile?.phoneNumber || formData.phone,
            location: updatedUser.profile?.location || formData.address,
          },
        });
        
        console.log("✅ [handleSave] Profile updated successfully in database");
        successToast("Profile Updated", t("profile.success.profileUpdated"));
        setIsEditing(false);
      } else {
        // Extract error message from response
        const errorMsg = (response as any).message || response.defaultMessage || "Failed to update profile";
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      console.error("❌ [handleSave] Profile update error:", error);
      const errorMessage = error?.response?.data?.result?.message 
        || error?.response?.data?.message 
        || error?.message 
        || "Failed to update profile. Please try again.";
      errorToast("Update Failed", errorMessage);
    }
  };

  const handlePasswordChange = async () => {
    if (!validatePasswordChange()) {
      return; // Don't proceed if validation fails
    }

    try {
      console.log("🔵 [handlePasswordChange] Starting password change...");
      
      const response = await changeUserPassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      
      console.log("🔵 [handlePasswordChange] API response:", response);
      
      if (response.status === 'Success' && response.result) {
        const result = response.result as ChangePasswordResponse;
        if (result.status === 'Success') {
          console.log("✅ [handlePasswordChange] Password changed successfully");
          successToast("Password Changed", t("profile.success.passwordChanged"));
          setShowPasswordChange(false);
          setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
          setPasswordErrors({});
        } else {
          // Result status is 'Failed'
          const errorMsg = result.message || response.defaultMessage || "Failed to change password";
          throw new Error(errorMsg);
        }
      } else {
        // Response status is not 'Success'
        const errorMsg = (response as any).message || response.defaultMessage || "Failed to change password";
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      console.error("❌ [handlePasswordChange] Password change error:", error);
      const errorMessage = error?.response?.data?.result?.message 
        || error?.response?.data?.message 
        || error?.message 
        || "Failed to change password. Please try again.";
      errorToast("Password Change Failed", errorMessage);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      // TODO: Call API to delete account
      clearAuth();
      navigate("/");
      successToast("Account Deleted", "Your account has been deleted successfully.");
    } catch (error) {
      errorToast("Delete Failed", "Failed to delete account. Please try again.");
    }
    setShowDeleteConfirm(false);
  };

  const handleLogout = async () => {
    try {
      // Call logout API
      await logoutMutation.mutateAsync();
      
      // Clear auth state
      clearAuth();
      
      // Navigate to auth page
      navigate("/auth");
      
      // Show success message
      successToast("Logged Out", "You have been logged out successfully.");
    } catch (error: any) {
      console.error("Logout error:", error);
      
      // Even if API call fails, clear local auth state
      clearAuth();
      navigate("/auth");
      
      // Show error but still redirect
      errorToast("Logout Warning", error?.response?.data?.message || error?.message || "Logged out locally, but server logout may have failed.");
    }
  };

  // Helper to get position classes for toast rendering
  const getPositionClasses = (position: NotificationPosition = "top-right"): string => {
    const positionMap: Record<NotificationPosition, string> = {
      "top-left": "fixed top-4 left-4",
      "top-center": "fixed top-4 left-1/2 -translate-x-1/2",
      "top-right": "fixed top-4 right-4",
      "bottom-left": "fixed bottom-4 left-4",
      "bottom-center": "fixed bottom-4 left-1/2 -translate-x-1/2",
      "bottom-right": "fixed bottom-4 right-4",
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

  if (!user) {
    return null; // Will redirect via useEffect
  }

  // Overview page - List of sections
  const renderOverview = () => (
    <>
      {/* Mobile Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 shadow-sm">
        <div className="px-4 py-3 flex items-center max-w-full">
          <button
            onClick={() => navigate("/")}
            className="mr-3 p-2 -ml-2 text-gray-600 dark:text-gray-300 active:text-gray-900 dark:active:text-white touch-manipulation"
            aria-label="Go back"
          >
            <MdArrowBack className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate flex-1">{t("profile.title")}</h1>
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Profile Sections List */}
        <div className="space-y-2">
          {/* Personal Information */}
          <button
            onClick={() => setCurrentView("personal")}
            className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 flex items-center justify-between border border-gray-200 dark:border-gray-700 active:bg-gray-50 dark:active:bg-gray-700 touch-manipulation"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                <MdPerson className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{t("profile.personalInfo.title")}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Manage your personal details</p>
              </div>
            </div>
            <MdChevronRight className="w-6 h-6 text-gray-400" />
          </button>

          {/* Account Settings */}
          <button
            onClick={() => setCurrentView("account")}
            className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 flex items-center justify-between border border-gray-200 dark:border-gray-700 active:bg-gray-50 dark:active:bg-gray-700 touch-manipulation"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                <MdSettings className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{t("profile.account.title")}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Password, logout, delete account</p>
              </div>
            </div>
            <MdChevronRight className="w-6 h-6 text-gray-400" />
          </button>

          {/* Preferences */}
          <button
            onClick={() => setCurrentView("preferences")}
            className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 flex items-center justify-between border border-gray-200 dark:border-gray-700 active:bg-gray-50 dark:active:bg-gray-700 touch-manipulation"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <MdNotifications className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{t("profile.preferences.title")}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Language, theme, notifications</p>
              </div>
            </div>
            <MdChevronRight className="w-6 h-6 text-gray-400" />
          </button>

          {/* Privacy & Security */}
          <button
            onClick={() => setCurrentView("privacy")}
            className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 flex items-center justify-between border border-gray-200 dark:border-gray-700 active:bg-gray-50 dark:active:bg-gray-700 touch-manipulation"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                <MdSecurity className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{t("profile.privacy.title")}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Security and privacy settings</p>
              </div>
            </div>
            <MdChevronRight className="w-6 h-6 text-gray-400" />
          </button>
        </div>
      </div>
    </>
  );

  // Section page header (reusable)
  const renderSectionHeader = (title: string) => (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 shadow-sm">
      <div className="px-4 py-3 flex items-center max-w-full">
        <button
          onClick={() => setCurrentView("overview")}
          className="mr-3 p-2 -ml-2 text-gray-600 dark:text-gray-300 active:text-gray-900 dark:active:text-white touch-manipulation"
          aria-label="Go back"
        >
          <MdArrowBack className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate flex-1">{title}</h1>
      </div>
    </div>
  );

  // Render section content
  const renderSectionContent = () => {
    if (currentView === "overview") {
      return renderOverview();
    }

    return (
      <>
        {renderSectionHeader(
          currentView === "personal" ? t("profile.personalInfo.title") :
          currentView === "account" ? t("profile.account.title") :
          currentView === "preferences" ? t("profile.preferences.title") :
          t("profile.privacy.title")
        )}

        <div className="px-3 sm:px-4 py-4 sm:py-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 sm:p-6">
            {/* Personal Information Section */}
            {currentView === "personal" && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{t("profile.personalInfo.title")}</h2>

              {/* Avatar - Mobile optimized */}
              <div className="flex flex-col items-center space-y-3 sm:space-y-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shadow-inner">
                  <FaUserCircle className="w-16 h-16 sm:w-20 sm:h-20 text-gray-400" />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <ButtonCommon variant="default" size="sm" fullWidth className="sm:w-auto">
                    {t("profile.personalInfo.changeAvatar")}
                  </ButtonCommon>
                  <ButtonCommon variant="cancel" size="sm" onClick={() => console.log("Remove avatar")} fullWidth className="sm:w-auto">
                    {t("profile.personalInfo.removeAvatar")}
                  </ButtonCommon>
                </div>
              </div>

              {/* Form Fields - Mobile optimized spacing */}
              <div className="space-y-4">
                {/* First Name */}
                <Input
                  type="text"
                  value={formData.firstName}
                  onChange={(value) => setFormData({ ...formData, firstName: value })}
                  label={t("profile.personalInfo.firstName") || "First Name"}
                  leftIcon={MdPerson}
                  error={errors.firstName}
                  fullWidth
                  required
                  size="md"
                  disabled={isEditing === false}
                />

                {/* Last Name */}
                <Input
                  type="text"
                  value={formData.lastName}
                  onChange={(value) => setFormData({ ...formData, lastName: value })}
                  label={t("profile.personalInfo.lastName") || "Last Name"}
                  leftIcon={MdPerson}
                  error={errors.lastName}
                  fullWidth
                  required
                  size="md"
                  disabled={isEditing === false}
                />

                {/* Email */}
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(value) => setFormData({ ...formData, email: value })}
                  label={t("profile.personalInfo.email")}
                  leftIcon={MdEmail}
                  error={errors.email}
                  fullWidth
                  required
                  size="md"
                  disabled
                />

                {/* Phone */}
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(value) => setFormData({ ...formData, phone: value })}
                  label={t("profile.personalInfo.phone")}
                  leftIcon={MdPhone}
                  error={errors.phone}
                  fullWidth
                  size="md"
                  disabled={isEditing === false}
                />

                {/* Address */}
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(value) => setFormData({ ...formData, address: value })}
                  label={t("profile.personalInfo.address")}
                  leftIcon={PiMapPinAreaFill}
                  error={errors.address}
                  fullWidth
                  size="md"
                  disabled={isEditing === false}
                />
              </div>

              {/* Bio */}
              <div className="pt-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t("profile.personalInfo.bio")}</label>
                {isEditing ? (
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder={t("profile.personalInfo.bioPlaceholder")}
                    rows={4}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none"
                  />
                ) : (
                  <div className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 min-h-[100px]">
                    {formData.bio || "No bio provided."}
                  </div>
                )}
              </div>

              {/* Save / Cancel Buttons - Mobile optimized */}
              {isEditing ? (
                <div className="flex flex-col gap-3 pt-4 sm:pt-6 border-t border-gray-100 dark:border-gray-700 mt-4">
                  <ButtonCommon variant="submit" onClick={handleSave} fullWidth size="md" className="touch-manipulation">
                    {t("profile.buttons.save")}
                  </ButtonCommon>
                  <ButtonCommon
                    variant="cancel"
                    onClick={() => {
                      if (user) {
                        setFormData({
                          firstName: user.profile?.firstName || "",
                          lastName: user.profile?.lastName || "",
                          email: user.email || "",
                          phone: user.profile?.phoneNumber || "",
                          address: user.profile?.location || "",
                          bio: user.profile?.bio || "",
                          language: locale || "en",
                          theme: "system",
                          emailNotifications: true,
                          pushNotifications: true,
                          smsNotifications: false,
                          twoFactorAuth: false,
                        });
                      }
                      setIsEditing(false);
                    }}
                    fullWidth
                    size="md"
                    className="touch-manipulation"
                  >
                    {t("profile.buttons.cancel")}
                  </ButtonCommon>
                </div>
              ) : (
                <div className="flex justify-end pt-4 sm:pt-6 border-t border-gray-100 dark:border-gray-700 mt-4">
                  <ButtonCommon variant="default" onClick={() => setIsEditing(true)} size="md" className="touch-manipulation">
                    {t("profile.personalInfo.buttons.edit")}
                  </ButtonCommon>
                </div>
              )}
            </div>
          )}

            {/* Account Settings Section */}
            {currentView === "account" && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{t("profile.account.title")}</h2>

              {/* Change Password */}
              {!showPasswordChange ? (
                <div>
                  <ButtonCommon 
                    variant="default" 
                    onClick={() => setShowPasswordChange(true)} 
                    icon={MdLock} 
                    iconPosition="left" 
                    fullWidth 
                    size="md"
                    className="touch-manipulation"
                  >
                    {t("profile.account.changePassword")}
                  </ButtonCommon>
                </div>
              ) : (
                <div className="space-y-4 p-4 sm:p-5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                  <h3 className="font-medium text-base text-gray-900 dark:text-white">{t("profile.account.changePassword")}</h3>

                  <div className="space-y-4">
                    <Input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(value) => setPasswordData({ ...passwordData, currentPassword: value })}
                      label={t("profile.account.currentPassword")}
                      leftIcon={MdLock}
                      error={passwordErrors.currentPassword}
                      fullWidth
                      required
                      size="md"
                    />

                    <Input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(value) => setPasswordData({ ...passwordData, newPassword: value })}
                      label={t("profile.account.newPassword")}
                      leftIcon={MdLock}
                      error={passwordErrors.newPassword}
                      fullWidth
                      required
                      size="md"
                    />

                    <Input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(value) => setPasswordData({ ...passwordData, confirmPassword: value })}
                      label={t("profile.account.confirmPassword")}
                      leftIcon={MdLock}
                      error={passwordErrors.confirmPassword}
                      fullWidth
                      required
                      size="md"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <ButtonCommon variant="submit" onClick={handlePasswordChange} fullWidth size="md" className="touch-manipulation">
                      {t("profile.buttons.update")}
                    </ButtonCommon>
                    <ButtonCommon
                      variant="cancel"
                      onClick={() => {
                        setShowPasswordChange(false);
                        setPasswordData({
                          currentPassword: "",
                          newPassword: "",
                          confirmPassword: "",
                        });
                        setPasswordErrors({});
                      }}
                      fullWidth
                      size="md"
                      className="touch-manipulation"
                    >
                      {t("profile.buttons.cancel")}
                    </ButtonCommon>
                  </div>
                </div>
              )}

              {/* Logout */}
              <div className="mt-6 sm:mt-8 p-4 sm:p-5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                <h3 className="font-medium text-base text-gray-900 dark:text-white mb-1.5">Logout</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">Sign out of your account</p>
                <ButtonCommon 
                  variant="default" 
                  onClick={handleLogout} 
                  icon={MdLogout} 
                  iconPosition="left" 
                  fullWidth 
                  size="md"
                  disabled={logoutMutation.isPending}
                  className="touch-manipulation"
                >
                  {logoutMutation.isPending ? "Logging out..." : "Logout"}
                </ButtonCommon>
              </div>

              {/* Delete Account */}
              <div className="mt-4 p-4 sm:p-5 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20">
                <h3 className="font-medium text-base text-red-900 dark:text-red-200 mb-1.5">{t("profile.account.deleteAccount")}</h3>
                <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 mb-4">{t("profile.account.deleteAccountWarning")}</p>
                <ButtonCommon 
                  variant="delete" 
                  onClick={() => setShowDeleteConfirm(true)} 
                  icon={MdDelete} 
                  iconPosition="left" 
                  fullWidth
                  size="md"
                  className="touch-manipulation"
                >
                  {t("profile.buttons.delete")}
                </ButtonCommon>
              </div>

              {/* Delete Confirmation Modal */}
              <ConfirmDelete
                isModalOpen={showDeleteConfirm}
                setIsModalOpen={setShowDeleteConfirm}
                onExcute={handleDeleteAccount}
                content={t("profile.account.deleteAccountWarning")}
              />
            </div>
          )}

            {/* Preferences Section */}
            {currentView === "preferences" && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{t("profile.preferences.title")}</h2>

              <div className="flex flex-col gap-4 sm:gap-5">
                {/* Language */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t("profile.preferences.language")}</label>
                  <SelectGray
                    value={formData.language}
                    onChange={(value) => {
                      const newLang = value as "en" | "vi";
                      setFormData({ ...formData, language: newLang });
                      setLocale(newLang);
                    }}
                    options={[
                      { key: "en", label: t("language.english") },
                      { key: "vi", label: t("language.vietnamese") },
                    ]}
                    className="w-full"
                  />
                </div>

                {/* Theme */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t("profile.preferences.theme")}</label>
                  <SelectGray
                    value={formData.theme}
                    onChange={(value) => setFormData({ ...formData, theme: value as string })}
                    options={[
                      { key: "light", label: t("profile.preferences.themeLight") },
                      { key: "dark", label: t("profile.preferences.themeDark") },
                      { key: "system", label: t("profile.preferences.themeSystem") },
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Notifications */}
              <div className="pt-2">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3 sm:mb-4">{t("profile.preferences.notifications")}</h3>
                <div className="space-y-3">
                  <label className="flex items-center py-2 touch-manipulation">
                    <input
                      type="checkbox"
                      checked={formData.emailNotifications}
                      onChange={(e) => setFormData({ ...formData, emailNotifications: e.target.checked })}
                      className="mr-3 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 touch-manipulation"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t("profile.preferences.emailNotifications")}</span>
                  </label>
                  <label className="flex items-center py-2 touch-manipulation">
                    <input
                      type="checkbox"
                      checked={formData.pushNotifications}
                      onChange={(e) => setFormData({ ...formData, pushNotifications: e.target.checked })}
                      className="mr-3 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 touch-manipulation"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t("profile.preferences.pushNotifications")}</span>
                  </label>
                  <label className="flex items-center py-2 touch-manipulation">
                    <input
                      type="checkbox"
                      checked={formData.smsNotifications}
                      onChange={(e) => setFormData({ ...formData, smsNotifications: e.target.checked })}
                      className="mr-3 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 touch-manipulation"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t("profile.preferences.smsNotifications")}</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4 sm:pt-6 border-t border-gray-100 dark:border-gray-700 mt-4">
                <ButtonCommon variant="submit" onClick={handleSave} fullWidth size="md" className="touch-manipulation">
                  {t("profile.buttons.save")}
                </ButtonCommon>
                <ButtonCommon variant="cancel" fullWidth size="md" className="touch-manipulation">
                  {t("profile.buttons.cancel")}
                </ButtonCommon>
              </div>
            </div>
          )}

            {/* Privacy & Security Section */}
            {currentView === "privacy" && (
            <div className="space-y-4 sm:space-y-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">{t("profile.privacy.title")}</h2>

              {/* Two-Factor Authentication */}
              <div className="flex flex-col gap-3 p-4 sm:p-5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                <div>
                  <h3 className="font-medium text-base text-gray-900 dark:text-white">{t("profile.privacy.twoFactorAuth")}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {formData.twoFactorAuth ? "Enabled" : "Add an extra layer of security to your account"}
                  </p>
                </div>
                <ButtonCommon
                  variant={formData.twoFactorAuth ? "warning" : "default"}
                  onClick={() => setFormData({ ...formData, twoFactorAuth: !formData.twoFactorAuth })}
                  fullWidth
                  size="md"
                  className="touch-manipulation"
                >
                  {formData.twoFactorAuth ? t("profile.privacy.disable2FA") : t("profile.privacy.enable2FA")}
                </ButtonCommon>
              </div>

              {/* Login History */}
              <div className="p-4 sm:p-5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                <h3 className="font-medium text-base text-gray-900 dark:text-white mb-1.5">{t("profile.privacy.loginHistory")}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">View your recent login activity</p>
                <ButtonCommon variant="default" size="md" fullWidth className="touch-manipulation">
                  {t("profile.privacy.loginHistory")}
                </ButtonCommon>
              </div>

              {/* Active Sessions */}
              <div className="p-4 sm:p-5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                <h3 className="font-medium text-base text-gray-900 dark:text-white mb-1.5">{t("profile.privacy.activeSessions")}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">Manage devices where you're currently signed in</p>
                <ButtonCommon variant="default" size="md" fullWidth className="touch-manipulation">
                  {t("profile.privacy.activeSessions")}
                </ButtonCommon>
              </div>

              {/* Export Data */}
              <div className="p-4 sm:p-5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                <h3 className="font-medium text-base text-gray-900 dark:text-white mb-1.5">{t("profile.privacy.dataExport")}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-4">{t("profile.privacy.dataExportDesc")}</p>
                <ButtonCommon
                  variant="default"
                  size="md"
                  onClick={() => {
                    successToast("Export Started", "Your data export has been initiated.");
                  }}
                  icon={MdDownload}
                  iconPosition="left"
                  fullWidth
                  className="touch-manipulation"
                >
                  {t("profile.buttons.export")}
                </ButtonCommon>
              </div>
            </div>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 pb-safe">
      {/* Toast Notifications - Mobile optimized positioning */}
      {(Object.keys(toastsByPosition) as NotificationPosition[]).map((position) => (
        <div key={position} className={getPositionClasses(position)} style={{ zIndex: 9999 }}>
          {toastsByPosition[position].map((toast) => (
            <Notification
              key={toast.id}
              type={toast.type}
              title={toast.title}
              message={toast.message}
              position={position}
              onClose={() => removeToast(toast.id)}
              duration={4000}
            />
          ))}
        </div>
      ))}

      {currentView === "overview" ? renderOverview() : renderSectionContent()}
    </div>
  );
}
