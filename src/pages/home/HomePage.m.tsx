import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ButtonCommon } from "@tnbt/react-favorit-style";
import { icons } from "@/components/ui/icons/Icons";
import { 
  MdEmail, 
  MdPhone, 
  MdLocationOn,
  MdSchool,
  MdTrendingUp,
  MdAccessTime,
  MdPerson,
  MdMenu
} from "react-icons/md";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useAuthStore } from "@/state/zustand";

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const GoogleIcon = icons.google;
  const FacebookIcon = icons.facebook;
  const GithubIcon = icons.github;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 w-full">
      {/* Navigation Bar - Mobile */}
      <nav className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled 
          ? "bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-md" 
          : "bg-transparent"
      }`}>
        <div className="max-w-[1280px] mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate("/")}
              className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            >
              English Learner
            </button>
            <div className="flex items-center space-x-3">
              {/* <LanguageSwitcher /> */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`p-2 transition ${
                  isScrolled 
                    ? "text-gray-700 dark:text-gray-300" 
                    : "text-gray-900 dark:text-white"
                }`}
                aria-label="Menu"
              >
                <MdMenu className="w-6 h-6" />
              </button>
            </div>
          </div>
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-col space-y-3">
                <button
                  onClick={() => {
                    navigate("/");
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  {t("home.navigation.home")}
                </button>
                {user ? (
                  <button
                    onClick={() => {
                      navigate("/profile");
                      setMobileMenuOpen(false);
                    }}
                    className="text-left text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
                  >
                    {user.profile?.firstName || user.profile?.lastName 
                      ? `${user.profile.firstName || ''} ${user.profile.lastName || ''}`.trim()
                      : user.email}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        navigate("/auth");
                        setMobileMenuOpen(false);
                      }}
                      className="text-left text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
                    >
                      {t("home.navigation.login")}
                    </button>
                    <ButtonCommon
                      onClick={() => {
                        navigate("/auth");
                        setMobileMenuOpen(false);
                      }}
                      variant="submit"
                      size="sm"
                      fullWidth
                    >
                      {t("home.navigation.signup")}
                    </ButtonCommon>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
        <div className="max-w-[1280px] mx-auto px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            {t("home.hero.title")}
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-3">
            {t("home.hero.subtitle")}
          </p>
          <p className="text-base text-gray-500 dark:text-gray-400 mb-6">
            {t("home.hero.description")}
          </p>
          <div className="flex flex-col gap-3">
            {user ? (<ButtonCommon
              onClick={() => navigate("/dashboard")}
              variant="submit"
              size="md"
              fullWidth
            >
              {t("home.hero.getStarted")}
            </ButtonCommon>) : (<ButtonCommon
              onClick={() => navigate("/auth")}
              variant="submit"
              size="md"
              fullWidth
            >
              {t("home.hero.signupNow")}
            </ButtonCommon  > 
            )}
            <ButtonCommon
              variant="default"
              size="md"
              fullWidth
            >
              {t("home.hero.learnMore")}
            </ButtonCommon>
          </div>
        </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white dark:bg-gray-900 py-8">
        <div className="max-w-[1280px] mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {t("home.features.title")}
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            {t("home.features.subtitle")}
          </p>
        </div>
        <div className="space-y-4">
          {/* Feature 1 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-lg">
            <div className="bg-blue-100 dark:bg-blue-900 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <MdSchool className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {t("home.features.vocabulary.title")}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("home.features.vocabulary.description")}
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-lg">
            <div className="bg-purple-100 dark:bg-purple-900 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <MdTrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {t("home.features.progress.title")}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("home.features.progress.description")}
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-lg">
            <div className="bg-green-100 dark:bg-green-900 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <MdAccessTime className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {t("home.features.practice.title")}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("home.features.practice.description")}
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-lg">
            <div className="bg-orange-100 dark:bg-orange-900 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <MdPerson className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {t("home.features.personalized.title")}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("home.features.personalized.description")}
            </p>
          </div>
        </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-gray-50 dark:bg-gray-800 py-12">
        <div className="max-w-[1280px] mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {t("home.contact.title")}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              {t("home.contact.subtitle")}
            </p>
          </div>
          <div className="space-y-6">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                <MdEmail className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                {t("home.contact.email")}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                support@englishlearner.com
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                <MdPhone className="w-7 h-7 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                {t("home.contact.phone")}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                +84 972-123-456
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                <MdLocationOn className="w-7 h-7 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                {t("home.contact.address")}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                5555 Khanh Mau Strest, Ninh Binh City
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="bg-white dark:bg-gray-900 py-12">
        <div className="max-w-[1280px] mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {t("home.social.title")}
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            {t("home.social.subtitle")}
          </p>
        </div>
        <div className="flex justify-center gap-4">
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center text-white transition-colors"
            aria-label="Facebook"
          >
            <FacebookIcon className="w-6 h-6" />
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-gray-900 hover:bg-gray-800 rounded-full flex items-center justify-center text-white transition-colors"
            aria-label="GitHub"
          >
            <GithubIcon className="w-6 h-6" />
          </a>
          <a
            href="https://google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 bg-white hover:bg-gray-100 rounded-full flex items-center justify-center border-2 border-gray-300 transition-colors"
            aria-label="Google"
          >
            <GoogleIcon className="w-6 h-6" />
          </a>
        </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="max-w-[1280px] mx-auto px-4">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">
              {t("home.footer.description")}
            </p>
            <p className="text-gray-500 dark:text-gray-500 text-xs">
              {t("home.footer.copyright")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
