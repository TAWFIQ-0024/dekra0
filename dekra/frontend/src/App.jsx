import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ThemeProvider } from './context/ThemeContext';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardClient from './pages/DashboardClient';
import MesVehicules from './pages/MesVehicules';
import NouvelleReservation from './pages/NouvelleReservation';
import DashboardTechnicien from './pages/DashboardTechnicien';
import SaisieControle from './pages/SaisieControle';
import DashboardAdmin from './pages/DashboardAdmin';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dekra-navy mx-auto mb-4"></div>
        <p className="text-slate-500 dark:text-slate-400">Chargement...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;
  return children;
};

const AppRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user.role === 'TECHNICIEN') return <Navigate to="/technicien" replace />;
  return <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Landing page — route racine */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Redirect après login selon rôle */}
            <Route path="/app" element={<AppRedirect />} />

            {/* Client */}
            <Route path="/dashboard" element={
              <ProtectedRoute roles={['CLIENT']}><DashboardClient /></ProtectedRoute>
            } />
            <Route path="/vehicules" element={
              <ProtectedRoute roles={['CLIENT']}><MesVehicules /></ProtectedRoute>
            } />
            <Route path="/reservation/nouvelle" element={
              <ProtectedRoute roles={['CLIENT']}><NouvelleReservation /></ProtectedRoute>
            } />

            {/* Technicien */}
            <Route path="/technicien" element={
              <ProtectedRoute roles={['TECHNICIEN', 'ADMIN']}><DashboardTechnicien /></ProtectedRoute>
            } />
            <Route path="/controle/:reservationId" element={
              <ProtectedRoute roles={['TECHNICIEN', 'ADMIN']}><SaisieControle /></ProtectedRoute>
            } />

            {/* Admin */}
            <Route path="/admin" element={
              <ProtectedRoute roles={['ADMIN']}><DashboardAdmin /></ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
