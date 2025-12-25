import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ButtonCommon } from "@tnbt/react-favorit-style";
import { icons } from "@/components/ui/icons/Icons";
import { MdEmail, MdPhone, MdLocationOn, MdSchool, MdTrendingUp, MdAccessTime, MdPerson } from "react-icons/md";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useAuthStore } from "@/state/zustand";
export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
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
              <button onClick={() => navigate("/")} className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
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
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* <LanguageSwitcher /> */}
              {user === null ? (<ButtonCommon onClick={() => navigate("/auth")} variant="submit" size="md" className={isScrolled ? "" : "shadow-lg"}>
                {t("home.navigation.signup")}
              </ButtonCommon>)  : (
                <ButtonCommon onClick={() => navigate("/profile")} variant="submit" size="md" className={`${isScrolled ? "" : "shadow-lg"} bg-pink-400`}>
                  {user.profile?.lastName || "English"} {user.profile?.firstName || "Learner"}
                </ButtonCommon>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">{t("home.hero.title")}</h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-4">{t("home.hero.subtitle")}</p>
            <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-8">{t("home.hero.description")}</p>
            <div className="flex justify-center gap-4">
              {user !== null ? (<ButtonCommon onClick={() => navigate("/dashboard")} variant="submit" size="lg" className="px-8">
                {t("home.hero.getStarted")}
              </ButtonCommon>) : (<ButtonCommon onClick={() => navigate("/auth")} variant="submit" size="lg" className="px-8">
                {t("home.hero.getStarted")}
              </ButtonCommon>)}
              <ButtonCommon variant="default" size="lg" className="px-8">
                {t("home.hero.learnMore")}
              </ButtonCommon>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white dark:bg-gray-900 py-16 -mt-px">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{t("home.features.title")}</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">{t("home.features.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-blue-100 dark:bg-blue-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <MdSchool className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{t("home.features.vocabulary.title")}</h3>
              <p className="text-gray-600 dark:text-gray-400">{t("home.features.vocabulary.description")}</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-purple-100 dark:bg-purple-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <MdTrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{t("home.features.progress.title")}</h3>
              <p className="text-gray-600 dark:text-gray-400">{t("home.features.progress.description")}</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-green-100 dark:bg-green-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <MdAccessTime className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{t("home.features.practice.title")}</h3>
              <p className="text-gray-600 dark:text-gray-400">{t("home.features.practice.description")}</p>
            </div>

            {/* Feature 4 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-orange-100 dark:bg-orange-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <MdPerson className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{t("home.features.personalized.title")}</h3>
              <p className="text-gray-600 dark:text-gray-400">{t("home.features.personalized.description")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-gray-50 dark:bg-gray-800 py-16 -mt-px">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{t("home.contact.title")}</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">{t("home.contact.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MdEmail className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{t("home.contact.email")}</h3>
              <p className="text-gray-600 dark:text-gray-400">support@englishlearner.com</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MdPhone className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{t("home.contact.phone")}</h3>
              <p className="text-gray-600 dark:text-gray-400">+84 972-123-456</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MdLocationOn className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{t("home.contact.address")}</h3>
              <p className="text-gray-600 dark:text-gray-400">5555 Khanh Mau Strest, Ninh Binh City</p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Section */}
      <section className="bg-white dark:bg-gray-900 py-16 -mt-px">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{t("home.social.title")}</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">{t("home.social.subtitle")}</p>
          </div>
          <div className="flex justify-center gap-6">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-14 h-14 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center text-white transition-colors"
              aria-label="Facebook"
            >
              <FacebookIcon className="w-7 h-7" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-14 h-14 bg-gray-900 hover:bg-gray-800 rounded-full flex items-center justify-center text-white transition-colors"
              aria-label="GitHub"
            >
              <GithubIcon className="w-7 h-7" />
            </a>
            <a
              href="https://google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-14 h-14 bg-white hover:bg-gray-100 rounded-full flex items-center justify-center border-2 border-gray-300 transition-colors"
              aria-label="Google"
            >
              <GoogleIcon className="w-7 h-7" />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">{t("home.footer.description")}</p>
            <p className="text-gray-500 dark:text-gray-500 text-xs">{t("home.footer.copyright")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
