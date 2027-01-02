import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import RedirectToLogin from '@/components/RedirectToLogin';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { I18nProvider, useAppText, useI18n } from '@/lib/i18n';
import ScrollToTop from './components/ScrollToTop';
// Route-level imports keep screens out of the initial bundle until needed.
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Mfa = lazy(() => import('./pages/Mfa'));
const Assistant = lazy(() => import('./pages/dashboard/Assistant'));
const DashboardLayout = lazy(() => import('@/components/dash/DashboardLayout'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Transactions = lazy(() => import('./pages/dashboard/Transactions'));
const Budgets = lazy(() => import('./pages/dashboard/Budgets'));
const Goals = lazy(() => import('./pages/dashboard/Goals'));
const Categories = lazy(() => import('./pages/dashboard/Categories'));
const Reports = lazy(() => import('./pages/dashboard/Reports'));
const Tips = lazy(() => import('./pages/dashboard/Tips'));
const Profile = lazy(() => import('./pages/dashboard/Profile'));

function AppLoading() {
  const t = useAppText();
  return (
    <div role="status" className="flex min-h-[40vh] items-center justify-center gap-3 text-ink-muted">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-brand/25 border-t-brand" aria-hidden="true" />
      <span className="font-body text-[13px]">{t('Chargement…')}</span>
    </div>
  );
}

const AuthenticatedApp = () => {
  const { user } = useAuth();
  const { syncLanguage } = useI18n();

  useEffect(() => {
    if (user?.preferred_language !== 'fr' && user?.preferred_language !== 'en') return;
    let explicitlySelected = false;
    try {
      explicitlySelected = window.localStorage.getItem('sb_lang_explicit') === '1';
    } catch {
      explicitlySelected = false;
    }
    if (!explicitlySelected) syncLanguage(user.preferred_language);
  }, [syncLanguage, user?.id, user?.preferred_language]);

  // Public routes render immediately; ProtectedRoute waits for session checks.
  return (
    <Suspense fallback={<AppLoading />}>
      <Routes>
        {/* Add your page Route elements here */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/mfa" element={<Mfa />} />

        <Route element={<ProtectedRoute unauthenticatedElement={<RedirectToLogin />} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/objectifs" element={<Goals />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/rapports" element={<Reports />} />
            <Route path="/conseils" element={<Tips />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};


function App() {

  return (
    <I18nProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <ScrollToTop />
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
    </I18nProvider>
  )
}

export default App
