import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { I18nProvider } from "@/lib/i18n";
import { lazy, Suspense, useEffect } from "react";
import Navbar from "./components/Navbar";
import InstallPrompt from "./components/InstallPrompt";
import AnnouncementBanner from "./components/AnnouncementBanner";
import DhikrBanner from "./components/DhikrBanner";
import YearPickerModal from "./components/YearPickerModal";
import OfflineBanner from "./components/OfflineBanner";
import OfflineIntroPrompt from "./components/OfflineIntroPrompt";
import { DesignProvider } from "./hooks/use-design";
import { DesignMagicOverlay } from "./components/DesignMagicOverlay";

// Keep landing & core year-tree routes instant; lazy-load heavier pages for tiny initial bundle!
import Index from "./pages/Index";
import YearDepartmentsPage from "./pages/YearDepartmentsPage";
import YearSemestersPage from "./pages/YearSemestersPage";
import YearCoursesPage from "./pages/YearCoursesPage";

const CoursePage = lazy(() => import("./pages/CoursePage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const LinksPage = lazy(() => import("./pages/LinksPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const BachelorTechPage = lazy(() => import("./pages/BachelorTechPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const SchedulePage = lazy(() => import("./pages/SchedulePage"));
const LearnCSharpPage = lazy(() => import("./pages/LearnCSharpPage"));
const LearnCPage = lazy(() => import("./pages/LearnCPage"));

const PageSkeleton = () => (
  <div className="min-h-screen pt-24 pb-16 px-4">
    <div className="container mx-auto max-w-4xl space-y-4 animate-pulse">
      <div className="h-8 w-56 rounded-xl bg-secondary/70" />
      <div className="h-4 w-80 max-w-full rounded-lg bg-secondary/50" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        <div className="h-32 rounded-2xl bg-secondary/50" />
        <div className="h-32 rounded-2xl bg-secondary/50" />
      </div>
    </div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: "offlineFirst",
      staleTime: 5 * 60 * 1000,
      gcTime: 20 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 1,
    },
    mutations: {
      networkMode: "offlineFirst",
    },
  },
});

const AppRoutes = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/year/:yearId/departments" element={<YearDepartmentsPage />} />
        <Route path="/year/:yearId/semesters" element={<YearSemestersPage />} />
        <Route path="/year/:yearId/courses" element={<YearCoursesPage />} />
        <Route path="/learn/csharp" element={<LearnCSharpPage />} />
        <Route path="/learn/csharp/:lessonId" element={<LearnCSharpPage />} />
        <Route path="/learn/c" element={<LearnCPage />} />
        <Route path="/learn/c/:lessonId" element={<LearnCPage />} />
        <Route path="/course/:id" element={<CoursePage />} />
        <Route path="/:yearId/:semesterId/:courseSlug" element={<CoursePage />} />
        <Route path="/:yearId/:semesterId/:courseSlug/:categorySlug" element={<CoursePage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/links" element={<LinksPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/bachelor-tech" element={<BachelorTechPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

const AppContent = () => {
  const location = useLocation();
  const isAdminOrLogin = location.pathname.startsWith("/admin") || location.pathname === "/login";

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const handler = (event: MessageEvent) => {
        if (event.data?.type === "FORCE_CACHE_CLEAR") {
          window.location.reload();
        }
      };
      navigator.serviceWorker.addEventListener("message", handler);
      return () => navigator.serviceWorker.removeEventListener("message", handler);
    }
  }, []);

  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-0 ambient-mesh" />
      <Navbar />
      <OfflineBanner />
      {!isAdminOrLogin && (
        <>
          <OfflineIntroPrompt />
          <AnnouncementBanner />
          <DhikrBanner />
          <InstallPrompt />
          <YearPickerModal />
        </>
      )}
      <div className="relative z-10 min-h-screen">
        <AppRoutes />
        {!isAdminOrLogin && <DesignMagicOverlay />}
      </div>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <I18nProvider>
      <DesignProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </TooltipProvider>
      </DesignProvider>
    </I18nProvider>
  </QueryClientProvider>
);

export default App;
