import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const DestinationsPage = lazy(() => import('./pages/public/DestinationsPage'));
const DestinationDetailPage = lazy(() => import('./pages/public/DestinationDetailPage'));
const PackagesPage = lazy(() => import('./pages/public/PackagesPage'));
const PackageDetailPage = lazy(() => import('./pages/public/PackageDetailPage'));
const BookingPage = lazy(() => import('./pages/public/BookingPage'));
const CmsPage = lazy(() => import('./pages/public/CmsPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));

const DashboardOverviewPage = lazy(() => import('./pages/customer/DashboardOverviewPage'));
const MyBookingsPage = lazy(() => import('./pages/customer/MyBookingsPage'));
const BookingDetailPage = lazy(() => import('./pages/customer/BookingDetailPage'));
const PaymentHistoryPage = lazy(() => import('./pages/customer/PaymentHistoryPage'));
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

function AdminPortalRedirect() {
  const adminUrl = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';
  if (typeof window !== 'undefined') {
    window.location.href = adminUrl;
  }
  return <RouteLoader />;
}

export default function App() {
  return (
    <BrowserRouter>
      <SiteConfigProvider>
        <AuthProvider>
          <Toaster theme="dark" richColors position="top-right" />
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/:slug" element={<PackageDetailPage />} />
                <Route path="/pages/:slug" element={<CmsPage />} />

                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route
                  path="/book/:slug"
                  element={
                    <ProtectedRoute>
                      <BookingPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardOverviewPage />} />
                <Route path="bookings" element={<MyBookingsPage />} />
                <Route path="bookings/:id" element={<BookingDetailPage />} />
                <Route path="payments" element={<PaymentHistoryPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              <Route path="/admin/*" element={<AdminPortalRedirect />} />
              <Route path="*" element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </SiteConfigProvider>
    </BrowserRouter>
  );
}
