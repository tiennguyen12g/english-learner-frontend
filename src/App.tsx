import "./App.css";
import "@/i18n/i18next"; // Initialize react-i18next
import { I18nProvider } from "@/i18n"; // Your own i18n (if you still need it)
import { QueryProvider } from "@/state/tanstack_query/QueryProvider";
import { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Test from "./playground/demo/Test";
import Error404 from "@/components/common/Error404";
import { createResponsiveLoader } from "@/utils/deviceUtils";
import QuillEditorUsage from "./components/quill-editor-package/QuillEditorUsage";
// Dynamic import with automatic device detection
// The same route "/auth" will automatically serve desktop or mobile version
const AuthPage = createResponsiveLoader(
  () => import("@/pages/auth/AuthPage"), // Desktop version
  () => import("@/pages/auth/AuthPage.m") // Mobile version
);

const HomePage = createResponsiveLoader(
  () => import("@/pages/home/HomePage"), // Desktop version
  () => import("@/pages/home/HomePage.m") // Mobile version
);

const ProfilePage = createResponsiveLoader(
  () => import("@/pages/profile/Profile"), // Desktop version
  () => import("@/pages/profile/Profile.m") // Mobile version
);

const DashboardPage = createResponsiveLoader(
  () => import("@/pages/dashboard/Dashboard"), // Desktop version
  () => import("@/pages/dashboard/Dashboard.m"), // Mobile version
);

const ArticleEditorPage = createResponsiveLoader(
  () => import("@/pages/articles/ArticleEditor"), // Desktop version
  () => import("@/pages/articles/ArticleEditor.m"), // Mobile version (same for now)
);

const MyArticlesPage = createResponsiveLoader(
  () => import("@/pages/articles/MyArticles"), // Desktop version
  () => import("@/pages/articles/MyArticles"), // Mobile version (same for now)
);

const ArticleDetailPage = createResponsiveLoader(
  () => import("@/pages/articles/ArticleDetail"), // Desktop version
  () => import("@/pages/articles/ArticleDetail.m"), // Mobile version (same for now)
);

const VocabularyListPage = createResponsiveLoader(
  () => import("@/pages/vocabulary/VocabularyList"), // Desktop version
  () => import("@/pages/vocabulary/VocabularyList"), // Mobile version (same for now)
);

const VocabularyFormPage = createResponsiveLoader(
  () => import("@/pages/vocabulary/VocabularyForm"), // Desktop version
  () => import("@/pages/vocabulary/VocabularyForm"), // Mobile version (same for now)
);

const AppContent = () => {
  const { pathname } = useLocation();

  // Show language switcher only on these routes
  const showLangSwitcher = pathname.startsWith("/test") || pathname.startsWith("/profile");

  // For auth page, we need full viewport height without wrapper constraints
  const isAuthPage = pathname === "/auth";

  if (isAuthPage) {
    return (
      <Routes>
        <Route
          path="/auth"
          element={
            <Suspense
              fallback={
                <div className="flex items-center justify-center" style={{ height: "100dvh" }}>
                  Loading...
                </div>
              }
            >
              <AuthPage />
            </Suspense>
          }
        />
      </Routes>
    );
  }

  // Check if current route is home page
  const isHomePage = pathname === "/";

  // For home page, don't add background wrapper - let the page handle its own backgrounds
  if (isHomePage) {
    return (
      <div className="min-h-screen  h-full box-border">
        <Routes>
          <Route
            path="/"
            element={
              <Suspense fallback={<div className="flex items-center justify-center min-h-screen ">Loading...</div>}>
                <HomePage />
              </Suspense>
            }
          />
        </Routes>
      </div>
    );
  }

  return (
    // className="bg-white px-0 py-0 flex justify-center flex-col items-center min-h-screen w-screen"
    <div>
      {/* {showLangSwitcher && (
        <div className="flex justify-center p-2">
          <LanguageSwitcher />
        </div>
      )} */}
      <Routes>
        <Route path="/test" element={<Test />} />
          <Route
          path="/quill-test"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <QuillEditorUsage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <DashboardPage />
            </Suspense>
          }
        />
        <Route
          path="/articles/create"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <ArticleEditorPage />
            </Suspense>
          }
        />
        <Route
          path="/articles/edit/:id"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <ArticleEditorPage />
            </Suspense>
          }
        />
        <Route
          path="/articles/my"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <MyArticlesPage />
            </Suspense>
          }
        />
        <Route
          path="/articles/:id"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <ArticleDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/vocabulary"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <VocabularyListPage />
            </Suspense>
          }
        />
        <Route
          path="/vocabulary/new"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <VocabularyFormPage />
            </Suspense>
          }
        />
        <Route
          path="/vocabulary/:id/edit"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <VocabularyFormPage />
            </Suspense>
          }
        />
        <Route
          path="/profile"
          element={
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
              <ProfilePage />
            </Suspense>
          }
        />
        {/* Catch-all */}
        <Route path="*" element={<Error404 />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <QueryProvider>
      <I18nProvider>
        <AppContent />
      </I18nProvider>
    </QueryProvider>
  );
}

export default App;
