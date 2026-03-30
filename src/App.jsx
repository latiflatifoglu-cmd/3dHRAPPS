import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import CompanyLogin from '@/pages/company/CompanyLogin';
import CompanyDashboard from '@/pages/company/CompanyDashboard';
import ParticipantLogin from '@/pages/participant/ParticipantLogin';
import ParticipantDashboard from '@/pages/participant/ParticipantDashboard';
import IndividualLogin from '@/pages/individual/IndividualLogin';
import IndividualDashboard from '@/pages/individual/IndividualDashboard';
import LandingPage from '@/pages/LandingPage';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import IndividualReport from '@/components/admin/IndividualReport';
import PaymentSuccess from '@/pages/individual/PaymentSuccess';
import { Loader2 } from 'lucide-react';
import DemoDataSetup from '@/pages/setup/DemoDataSetup';
import PasswordReset from '@/pages/auth/PasswordReset';

function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  const getRole = () => user?.user_metadata?.role;

  if (loading && location.pathname !== '/password-reset') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <div className="text-xl font-semibold text-gray-700 ml-4">Yükleniyor...</div>
      </div>
    );
  }

  const ProtectedRoute = ({ children, role, redirectTo = "/" }) => {
    const userRole = getRole();
    if (!user || (role && userRole !== role)) {
      return <Navigate to={redirectTo} replace />;
    }
    return children;
  };

  const getHomeRedirect = () => {
    if (!user) return <LandingPage />;
    const role = getRole();
    switch (role) {
      case 'admin':
        return <Navigate to="/admin/dashboard" />;
      case 'company_admin':
        return <Navigate to="/company/dashboard" />;
      case 'employee':
        return <Navigate to="/individual/dashboard" />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <Routes>
      <Route path="/" element={getHomeRedirect()} />
      
      {/* Auth Routes */}
      <Route path="/admin/login" element={user && getRole() === 'admin' ? <Navigate to="/admin/dashboard" /> : <AdminLogin />} />
      <Route path="/company/login" element={user && getRole() === 'company_admin' ? <Navigate to="/company/dashboard" /> : <CompanyLogin />} />
      <Route path="/participant/login" element={<ParticipantLogin />} />
      <Route path="/individual/login" element={user && getRole() === 'employee' ? <Navigate to="/individual/dashboard" /> : <IndividualLogin />} />
      <Route path="/password-reset" element={<PasswordReset />} />
      
      {/* Special Setup Route */}
      <Route path="/setup" element={<DemoDataSetup />} />

      {/* Protected Routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute role="admin" redirectTo="/admin/login">
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/company/dashboard" element={
        <ProtectedRoute role="company_admin" redirectTo="/company/login">
          <CompanyDashboard />
        </ProtectedRoute>
      } />
      <Route path="/participant/dashboard" element={<ParticipantDashboard />} />
      <Route path="/individual/dashboard" element={
          <ProtectedRoute role="employee" redirectTo="/individual/login">
              <IndividualDashboard />
          </ProtectedRoute>
      } />
      <Route path="/individual/payment-success" element={
          <ProtectedRoute role="employee" redirectTo="/individual/login">
              <PaymentSuccess />
          </ProtectedRoute>
      } />

      {/* Standalone Report Route */}
      <Route path="/report/individual" element={<IndividualReport />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;