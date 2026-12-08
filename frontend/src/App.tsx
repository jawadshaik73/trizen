import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { SkeletonBlock } from './components/ui/Skeleton';
import { ToastProvider } from './components/ui/ToastProvider';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const ProviderDashboard = lazy(() =>
  import('./pages/provider/ProviderDashboard').then((m) => ({ default: m.ProviderDashboard }))
);
const ProfileWizardPage = lazy(() =>
  import('./pages/provider/ProfileWizardPage').then((m) => ({ default: m.ProfileWizardPage }))
);
const DocumentsPage = lazy(() =>
  import('./pages/provider/DocumentsPage').then((m) => ({ default: m.DocumentsPage }))
);
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const ProvidersListPage = lazy(() =>
  import('./pages/admin/ProvidersListPage').then((m) => ({ default: m.ProvidersListPage }))
);

const PageFallback: React.FC = () => (
  <div className="space-y-4">
    <SkeletonBlock className="h-12 w-64" />
    <SkeletonBlock className="h-48 w-full" />
  </div>
);

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Provider Protected Workspace */}
                <Route
                  path="/provider"
                  element={
                    <ProtectedRoute allowedRoles={['provider']}>
                      <AppShell>
                        <ProviderDashboard />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider/profile"
                  element={
                    <ProtectedRoute allowedRoles={['provider']}>
                      <AppShell>
                        <ProfileWizardPage />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider/documents"
                  element={
                    <ProtectedRoute allowedRoles={['provider']}>
                      <AppShell>
                        <DocumentsPage />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Workspace */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AppShell>
                        <AdminDashboard />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/providers"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AppShell>
                        <ProvidersListPage />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
