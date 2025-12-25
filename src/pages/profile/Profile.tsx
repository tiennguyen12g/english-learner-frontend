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
import { MdPerson, MdEmail, MdPhone, MdLock, MdDelete, MdDownload, MdLogout } from "react-icons/md";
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
  const [activeTab, setActiveTab] = useState<"personal" | "account" | "preferences" | "privacy">("personal");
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
    console.log("🔵 [handleSave] Starting profile save...");
    console.log("🔵 [handleSave] Form data:", formData);
    
    if (!validatePersonalInfo()) {
      console.log("❌ [handleSave] Validation failed");
      return; // Don't proceed if validation fails
    }
    
    if (!user) {
      console.log("❌ [handleSave] User not found");
      errorToast("Error", "User not found. Please log in again.");
      return;
    }

    try {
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

  const tabs = [
    { id: "personal" as const, label: t("profile.personalInfo.title") },
    { id: "account" as const, label: t("profile.account.title") },
    { id: "preferences" as const, label: t("profile.preferences.title") },
    { id: "privacy" as const, label: t("profile.privacy.title") },
  ];

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 w-screen">
      {/* Toast Notifications */}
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
              duration={5000}
            />
          ))}
        </div>
      ))}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("profile.title")}</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">{t("profile.subtitle")}</p>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="flex space-x-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Personal Information Tab */}
          {activeTab === "personal" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t("profile.personalInfo.title")}</h2>

              {/* Avatar */}
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <FaUserCircle className="w-16 h-16 text-gray-400" />
                </div>
                <div className="flex gap-3 items-center">
                  <ButtonCommon variant="default" size="sm">
                    {t("profile.personalInfo.changeAvatar")}
                  </ButtonCommon>
                  <ButtonCommon variant="cancel" size="sm" className="ml-2" onClick={() => console.log("Remove avatar")}>
                    {t("profile.personalInfo.removeAvatar")}
                  </ButtonCommon>
                </div>
              </div>

              <div className="flex gap-3 justify-between">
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
              </div>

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

              <div className="flex gap-3 justify-between">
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
                  type="url"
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
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t("profile.personalInfo.bio")}</label>
                {isEditing ? (<textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder={t("profile.personalInfo.bioPlaceholder")}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />) : (<div className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 p-3 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800">{formData.bio || "No bio provided."}</div>
                )}
              </div>

              {/* Save / Cancel Buttons */}
              {isEditing ? (
              <div className="flex justify-end space-x-3">
                <ButtonCommon
                  variant="cancel"
                  onClick={() => {
                    // Reset form to user data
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
                >
                  {t("profile.buttons.cancel")}
                </ButtonCommon>
                <ButtonCommon variant="submit" onClick={handleSave}>
                  {t("profile.buttons.save")}
                </ButtonCommon>
              </div>
              ) : (
                <div className="flex justify-end">
                  <ButtonCommon variant="default" onClick={() => setIsEditing(true)}>
                    {t("profile.personalInfo.buttons.edit")}
                  </ButtonCommon>
                </div>
              )
                  }

            </div>
          )}

          {/* Account Settings Tab */}
          {activeTab === "account" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t("profile.account.title")}</h2>

              {/* Change Password */}
              {!showPasswordChange ? (
                <div>
                  <ButtonCommon variant="default" onClick={() => setShowPasswordChange(true)} icon={MdLock} iconPosition="left">
                    {t("profile.account.changePassword")}
                  </ButtonCommon>
                </div>
              ) : (
                <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <h3 className="font-medium text-gray-900 dark:text-white">{t("profile.account.changePassword")}</h3>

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

                  <div className="flex justify-end space-x-3">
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
                    >
                      {t("profile.buttons.cancel")}
                    </ButtonCommon>
                    <ButtonCommon variant="submit" onClick={handlePasswordChange}>
                      {t("profile.buttons.update")}
                    </ButtonCommon>
                  </div>
                </div>
              )}

              {/* Logout */}
              <div className="mt-8 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">Logout</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Sign out of your account</p>
                <ButtonCommon variant="default" onClick={handleLogout} icon={MdLogout} iconPosition="left" disabled={logoutMutation.isPending}>
                  {logoutMutation.isPending ? "Logging out..." : "Logout"}
                </ButtonCommon>
              </div>

              {/* Delete Account */}
              <div className="mt-8 p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20">
                <h3 className="font-medium text-red-900 dark:text-red-200 mb-2">{t("profile.account.deleteAccount")}</h3>
                <p className="text-sm text-red-700 dark:text-red-300 mb-4">{t("profile.account.deleteAccountWarning")}</p>
                <ButtonCommon variant="delete" onClick={() => setShowDeleteConfirm(true)} icon={MdDelete} iconPosition="left">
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

          {/* Preferences Tab */}
          {activeTab === "preferences" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t("profile.preferences.title")}</h2>

              <div className="flex gap-3">
                {/* Language */}
                <div className="flex-1">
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
                <div className="flex-1">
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
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">{t("profile.preferences.notifications")}</h3>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.emailNotifications}
                      onChange={(e) => setFormData({ ...formData, emailNotifications: e.target.checked })}
                      className="mr-2 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t("profile.preferences.emailNotifications")}</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.pushNotifications}
                      onChange={(e) => setFormData({ ...formData, pushNotifications: e.target.checked })}
                      className="mr-2 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t("profile.preferences.pushNotifications")}</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.smsNotifications}
                      onChange={(e) => setFormData({ ...formData, smsNotifications: e.target.checked })}
                      className="mr-2 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t("profile.preferences.smsNotifications")}</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <ButtonCommon variant="cancel">{t("profile.buttons.cancel")}</ButtonCommon>
                <ButtonCommon variant="submit" onClick={handleSave}>
                  {t("profile.buttons.save")}
                </ButtonCommon>
              </div>
            </div>
          )}

          {/* Privacy & Security Tab */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t("profile.privacy.title")}</h2>

              {/* Two-Factor Authentication */}
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">{t("profile.privacy.twoFactorAuth")}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formData.twoFactorAuth ? "Enabled" : "Add an extra layer of security to your account"}
                  </p>
                </div>
                <ButtonCommon
                  variant={formData.twoFactorAuth ? "warning" : "default"}
                  onClick={() => setFormData({ ...formData, twoFactorAuth: !formData.twoFactorAuth })}
                >
                  {formData.twoFactorAuth ? t("profile.privacy.disable2FA") : t("profile.privacy.enable2FA")}
                </ButtonCommon>
              </div>

              {/* Login History */}
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">{t("profile.privacy.loginHistory")}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">View your recent login activity</p>
                <ButtonCommon variant="default" size="sm">
                  {t("profile.privacy.loginHistory")}
                </ButtonCommon>
              </div>

              {/* Active Sessions */}
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">{t("profile.privacy.activeSessions")}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Manage devices where you're currently signed in</p>
                <ButtonCommon variant="default" size="sm">
                  {t("profile.privacy.activeSessions")}
                </ButtonCommon>
              </div>

              {/* Export Data */}
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">{t("profile.privacy.dataExport")}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{t("profile.privacy.dataExportDesc")}</p>
                <ButtonCommon
                  variant="default"
                  size="sm"
                  onClick={() => {
                    // TODO: Implement data export
                    successToast("Export Started", "Your data export has been initiated.");
                  }}
                  icon={MdDownload}
                  iconPosition="left"
                >
                  {t("profile.buttons.export")}
                </ButtonCommon>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
