import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Topbar from './components/Topbar';
import ToastContainer from './components/ToastContainer';
import StudentLogin from './pages/StudentLogin';
import StudentLobby from './pages/StudentLobby';
import LiveTest from './pages/LiveTest';
import ResultPage from './pages/ResultPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

function StudentRoute({ children }) {
  const { user, loadingSession } = useAuth();
  if (loadingSession) return null;
  if (!user || user.role !== 'student') return <Navigate to="/" replace />;
  return children;
}

function AdminRoute() {
  const { user, loadingSession } = useAuth();
  if (loadingSession) return null;
  if (user && user.role === 'host') return <AdminDashboard />;
  return <AdminLogin />;
}

function HomeRoute() {
  const { user, loadingSession } = useAuth();
  if (loadingSession) return null;
  if (user?.role === 'student') return <Navigate to="/lobby" replace />;
  if (user?.role === 'host') return <Navigate to="/admin" replace />;
  return <StudentLogin />;
}

function AppRoutes() {
  return (
    <>
      <Topbar />
      <ToastContainer />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route
            path="/lobby"
            element={
              <StudentRoute>
                <StudentLobby />
              </StudentRoute>
            }
          />
          <Route
            path="/test"
            element={
              <StudentRoute>
                <LiveTest />
              </StudentRoute>
            }
          />
          <Route
            path="/result"
            element={
              <StudentRoute>
                <ResultPage />
              </StudentRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
