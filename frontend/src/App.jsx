import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { LoadingScreen } from './animations/motionPrimitives';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import {
  LoginPage,
  SignupPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from './pages/AuthPages';

const DashboardHome = lazy(() => import('./dashboard/DashboardHome').then((m) => ({ default: m.DashboardHome })));
const MyPortfoliosPage = lazy(() => import('./dashboard/MyPortfoliosPage').then((m) => ({ default: m.MyPortfoliosPage })));
const TemplatesGalleryPage = lazy(() => import('./dashboard/TemplatesGalleryPage').then((m) => ({ default: m.TemplatesGalleryPage })));
const PortfolioBuilderPage = lazy(() => import('./dashboard/PortfolioBuilderPage').then((m) => ({ default: m.PortfolioBuilderPage })));
const LiveEditorPage = lazy(() => import('./editor/LiveEditorPage').then((m) => ({ default: m.LiveEditorPage })));
const ResumeBuilderPage = lazy(() => import('./dashboard/ResumeBuilderPage').then((m) => ({ default: m.ResumeBuilderPage })));
const AnalyticsPage = lazy(() => import('./dashboard/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
const AdminDashboardPage = lazy(() => import('./dashboard/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const SettingsPage = lazy(() => import('./dashboard/SettingsAndSupportPages').then((m) => ({ default: m.SettingsPage })));
const SupportPage = lazy(() => import('./dashboard/SettingsAndSupportPages').then((m) => ({ default: m.SupportPage })));
const PublicPortfolioPage = lazy(() => import('./pages/PublicPortfolioPage').then((m) => ({ default: m.PublicPortfolioPage })));

function ProtectedRoute({ children }) {
  const { isAuthenticated, demoSession, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated && !demoSession) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="noise-overlay" aria-hidden="true" />
            <Suspense fallback={<LoadingScreen />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/p/:slug" element={<PublicPortfolioPage />} />

                {/* Protected SaaS Workspace (supports real auth & explicit Demo Sandbox) */}
                <Route
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<DashboardHome />} />
                  <Route path="/portfolios" element={<MyPortfoliosPage />} />
                  <Route path="/builder" element={<PortfolioBuilderPage />} />
                  <Route path="/editor" element={<LiveEditorPage />} />
                  <Route path="/templates" element={<TemplatesGalleryPage />} />
                  <Route path="/resume" element={<ResumeBuilderPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/support" element={<SupportPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
