import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/shared/Navbar';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/admin/AdminDashboard';
import EventsPage from './components/student/EventsPage';
import MyRegistrations from './components/student/MyRegistrations';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Main App Component
function AppContent() {
  const { user } = useAuth();

  return (
    <Router>
      {user && <Navbar />}
      <div className={user ? "main-content" : ""}>
        <Routes>
          <Route
            path="/"
            element={
              !user ? <LoginPage />
                : user.role === 'admin' ? <Navigate to="/admin" />
                  : <Navigate to="/events" />
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/events"
            element={
              <ProtectedRoute allowedRole="student">
                <EventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-events"
            element={
              <ProtectedRoute allowedRole="student">
                <MyRegistrations />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;