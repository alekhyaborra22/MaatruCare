import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { NetworkSyncProvider } from './context/NetworkSyncContext';
import { Layout } from './components/layout/Layout';
import { LandingPage } from './pages/LandingPage';
import { StatusPage } from './pages/StatusPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { PendingApprovalPage } from './pages/PendingApprovalPage';
import { PatientDashboard } from './pages/dashboards/PatientDashboard';
import { EmergencyHandoverPage } from './pages/patient/EmergencyHandoverPage';
import { AshaDashboard } from './pages/dashboards/AshaDashboard';
import { HospitalDashboard } from './pages/dashboards/HospitalDashboard';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

export function App() {
  return (
    <LanguageProvider>
      <NetworkSyncProvider>
        <AuthProvider>
          <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/status" element={<StatusPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/pending-approval" element={<PendingApprovalPage />} />

          {/* Protected Role Dashboards & Emergency Routes */}
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={['pregnant_woman']}>
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/emergency-handover"
            element={
              <ProtectedRoute allowedRoles={['pregnant_woman', 'asha_worker', 'hospital_coordinator']}>
                <EmergencyHandoverPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/asha/dashboard"
            element={
              <ProtectedRoute allowedRoles={['asha_worker']}>
                <AshaDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/dashboard"
            element={
              <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                <HospitalDashboard />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
          </Layout>
        </AuthProvider>
      </NetworkSyncProvider>
    </LanguageProvider>
  );
}

export default App;
