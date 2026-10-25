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
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Pregnant Woman Pages
import { PatientDashboard } from './pages/dashboards/PatientDashboard';
import { PatientPregnancyPage } from './pages/patient/PatientPregnancyPage';
import { PatientRecordsPage } from './pages/patient/PatientRecordsPage';
import { PatientReportsPage } from './pages/patient/PatientReportsPage';
import { PatientReferralsPage } from './pages/patient/PatientReferralsPage';
import { PatientContactsPage } from './pages/patient/PatientContactsPage';
import { PatientProfilePage } from './pages/patient/PatientProfilePage';
import { EmergencyHandoverPage } from './pages/patient/EmergencyHandoverPage';

// ASHA / ANM Worker Pages
import { AshaDashboard } from './pages/dashboards/AshaDashboard';
import { AshaAssignedPage } from './pages/asha/AshaAssignedPage';
import { AshaVisitsPage } from './pages/asha/AshaVisitsPage';
import { AshaReferralsPage } from './pages/asha/AshaReferralsPage';
import { AshaTasksPage } from './pages/asha/AshaTasksPage';

// Hospital Coordinator Pages
import { HospitalDashboard } from './pages/dashboards/HospitalDashboard';
import { HospitalIncomingPage } from './pages/hospital/HospitalIncomingPage';
import { HospitalTrackingPage } from './pages/hospital/HospitalTrackingPage';
import { HospitalArrivalCarePage } from './pages/hospital/HospitalArrivalCarePage';
import { HospitalFollowUpsPage } from './pages/hospital/HospitalFollowUpsPage';
import { HospitalEscalationsPage } from './pages/hospital/HospitalEscalationsPage';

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

              {/* Pregnant Woman Routes */}
              <Route
                path="/patient/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/pregnancy"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientPregnancyPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/records"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientRecordsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/reports"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/referrals"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientReferralsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/contacts"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientContactsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/profile"
                element={
                  <ProtectedRoute allowedRoles={['pregnant_woman']}>
                    <PatientProfilePage />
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

              {/* ASHA / ANM Worker Routes */}
              <Route
                path="/asha/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['asha_worker']}>
                    <AshaDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/asha/assigned"
                element={
                  <ProtectedRoute allowedRoles={['asha_worker']}>
                    <AshaAssignedPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/asha/visits"
                element={
                  <ProtectedRoute allowedRoles={['asha_worker']}>
                    <AshaVisitsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/asha/referrals"
                element={
                  <ProtectedRoute allowedRoles={['asha_worker']}>
                    <AshaReferralsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/asha/tasks"
                element={
                  <ProtectedRoute allowedRoles={['asha_worker']}>
                    <AshaTasksPage />
                  </ProtectedRoute>
                }
              />

              {/* Hospital Coordinator Routes */}
              <Route
                path="/hospital/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                    <HospitalDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/hospital/incoming"
                element={
                  <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                    <HospitalIncomingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/hospital/tracking"
                element={
                  <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                    <HospitalTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/hospital/arrival-care"
                element={
                  <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                    <HospitalArrivalCarePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/hospital/follow-ups"
                element={
                  <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                    <HospitalFollowUpsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/hospital/escalations"
                element={
                  <ProtectedRoute allowedRoles={['hospital_coordinator']}>
                    <HospitalEscalationsPage />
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
