import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import MapPage from './pages/MapPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Buyer Pages
import BuyerDashboard from './pages/dashboard/BuyerDashboard';
import FavoritesPage from './pages/dashboard/FavoritesPage';
import SavedSearchesPage from './pages/dashboard/SavedSearchesPage';
import UserInquiriesPage from './pages/dashboard/UserInquiriesPage';
import ProfilePage from './pages/dashboard/ProfilePage';

// Agent Pages
import AgentDashboard from './pages/agent/AgentDashboard';
import AgentProperties from './pages/agent/AgentProperties';
import AddProperty from './pages/agent/AddProperty';
import EditProperty from './pages/agent/EditProperty';
import AgentInquiries from './pages/agent/AgentInquiries';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProperties from './pages/admin/AdminProperties';
import AdminUsers from './pages/admin/AdminUsers';

// Protected Route Guard
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/properties" element={<PropertiesPage />} />
      <Route path="/properties/:id" element={<PropertyDetailPage />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Buyer Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['buyer', 'agent', 'admin']}>
            <BuyerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/favorites"
        element={
          <ProtectedRoute allowedRoles={['buyer', 'agent', 'admin']}>
            <FavoritesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/saved-searches"
        element={
          <ProtectedRoute allowedRoles={['buyer', 'agent', 'admin']}>
            <SavedSearchesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/inquiries"
        element={
          <ProtectedRoute allowedRoles={['buyer', 'agent', 'admin']}>
            <UserInquiriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/profile"
        element={
          <ProtectedRoute allowedRoles={['buyer', 'agent', 'admin']}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Agent Protected Routes */}
      <Route
        path="/agent/dashboard"
        element={
          <ProtectedRoute allowedRoles={['agent', 'admin']}>
            <AgentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/properties"
        element={
          <ProtectedRoute allowedRoles={['agent', 'admin']}>
            <AgentProperties />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/properties/new"
        element={
          <ProtectedRoute allowedRoles={['agent', 'admin']}>
            <AddProperty />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/properties/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['agent', 'admin']}>
            <EditProperty />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/inquiries"
        element={
          <ProtectedRoute allowedRoles={['agent', 'admin']}>
            <AgentInquiries />
          </ProtectedRoute>
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/properties"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProperties />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      {/* Fallback Catch-all Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
