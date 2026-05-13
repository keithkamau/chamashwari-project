import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Pages
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import DashboardPage from "../pages/DashboardPage";
import CreateChamaPage from "../pages/CreateChamaPage";
import JoinChamaPage from "../pages/JoinChamaPage";
import ChamaDetailPage from "../pages/ChamaDetailPage";
import ContributionsPage from "../pages/ContributionsPage";
import LoansPage from "../pages/LoansPage";
import MeetingsPage from "../pages/MeetingsPage";

// Route Guards
const ProtectedRoute = ({ children }) => {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to='/login' replace />;
};

const PublicRoute = ({ children }) => {
  const { currentUser } = useAuth();
  return !currentUser ? children : <Navigate to='/dashboard' replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Default */}
      <Route path='/' element={<Navigate to='/login' replace />} />

      {/* Public */}
      <Route
        path='/login'
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path='/register'
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* Protected */}
      <Route
        path='/dashboard'
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/chama/create'
        element={
          <ProtectedRoute>
            <CreateChamaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/chama/join'
        element={
          <ProtectedRoute>
            <JoinChamaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/chama/:chamaId'
        element={
          <ProtectedRoute>
            <ChamaDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/chama/:chamaId/contributions'
        element={
          <ProtectedRoute>
            <ContributionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/chama/:chamaId/loans'
        element={
          <ProtectedRoute>
            <LoansPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/chama/:chamaId/meetings'
        element={
          <ProtectedRoute>
            <MeetingsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path='*' element={<Navigate to='/dashboard' replace />} />
    </Routes>
  );
};

export default AppRoutes;
