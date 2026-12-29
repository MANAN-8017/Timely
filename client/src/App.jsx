import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";

import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import StudentDashboard from "./pages/student/Dashboard.jsx";
import FacultyDashboard from "./pages/faculty/Dashboard.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import "./App.css";

function getDashboardPath(role) {
  switch (role) {
    case "student":
      return "/student/dashboard";
    case "faculty":
      return "/faculty/dashboard";
    case "admin":
      return "/admin/dashboard";
    default:
      return "/login";
  }
}

function AppRoutes() {
  const { user, token, isAuthenticated, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 text-indigo-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading Timely...</p>
        </div>
      </div>
    );
  }

  const homePath = isAuthenticated ? getDashboardPath(user?.role) : "/login";

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to={homePath} replace /> : <Login />
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? <Navigate to={homePath} replace /> : <Register />
        }
      />
      <Route
        path="/student/*"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentDashboard user={user} token={token} onLogout={logout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/*"
        element={
          <ProtectedRoute allowedRoles={["faculty"]}>
            <FacultyDashboard user={user} token={token} onLogout={logout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to={homePath} replace />} />
      <Route path="*" element={<Navigate to={homePath} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
