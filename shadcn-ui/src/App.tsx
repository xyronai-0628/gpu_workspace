import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ProtectedRoute, PublicRoute } from '@/components/auth/ProtectedRoute';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth, AuthContext } from '@/hooks/useAuth';
import { ROUTES } from '@/utils/constants';

// Pages
import Index from './pages/Index';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount, error: unknown) => {
        // Don't retry on 401/403 errors
        if (error && typeof error === 'object' && 'status' in error) {
          const statusError = error as { status: number };
          if (statusError.status === 401 || statusError.status === 403) {
            return false;
          }
        }
        return failureCount < 3;
      },
    },
  },
});

function AppContent() {
  const authState = useAuth();

  return (
    <AuthContext.Provider value={authState}>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path={ROUTES.HOME} element={<Index />} />
            <Route
              path={ROUTES.LOGIN}
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />

            {/* Protected Routes */}
            <Route
              path={ROUTES.DASHBOARD}
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.INSTANCES}
              element={
                <ProtectedRoute>
                  <div className="container py-6">
                    <h1 className="text-2xl font-bold">Instances</h1>
                    <p className="text-muted-foreground">Manage your GPU instances</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.TEMPLATES}
              element={
                <ProtectedRoute>
                  <div className="container py-6">
                    <h1 className="text-2xl font-bold">Templates</h1>
                    <p className="text-muted-foreground">Browse AI/ML templates</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.BILLING}
              element={
                <ProtectedRoute>
                  <div className="container py-6">
                    <h1 className="text-2xl font-bold">Billing</h1>
                    <p className="text-muted-foreground">Manage credits and payments</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.MONITORING}
              element={
                <ProtectedRoute>
                  <div className="container py-6">
                    <h1 className="text-2xl font-bold">Monitoring</h1>
                    <p className="text-muted-foreground">Analytics and usage reports</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.PROFILE}
              element={
                <ProtectedRoute>
                  <div className="container py-6">
                    <h1 className="text-2xl font-bold">Profile</h1>
                    <p className="text-muted-foreground">Manage your account settings</p>
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.SUPPORT}
              element={
                <ProtectedRoute>
                  <div className="container py-6">
                    <h1 className="text-2xl font-bold">Support</h1>
                    <p className="text-muted-foreground">Get help and contact support</p>
                  </div>
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthContext.Provider>
  );
}

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster richColors position="top-right" />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;