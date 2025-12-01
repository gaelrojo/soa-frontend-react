import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/auth/Login';
import Dashboard from './pages/Dashboard';
import ProductosList from './pages/productos/ProductosList';
import ProductoDetalle from './pages/productos/ProductoDetalle';
import ProductoForm from './pages/productos/ProductoForm';
import VentasList from './pages/ventas/VentasList';
import VentaDetalle from './pages/ventas/VentaDetalle';
import VentaForm from './pages/ventas/VentaForm';
import UsuariosList from './pages/usuarios/UsuariosList';
import UsuarioForm from './pages/usuarios/UsuarioForm';
import Reportes from './pages/reportes/Reportes';
import RolesList from './pages/roles/RolesList';
import RolDetalle from './pages/roles/RolDetalle';
import RolForm from './pages/roles/RolForm';
import CategoriasList from './pages/categorias/CategoriasList';
import CategoriaForm from './pages/categorias/CategoriaForm';
import ProtectedRoute from './components/auth/ProtectedRoute';
import authService from './services/authService';

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta raíz */}
        <Route 
          path="/" 
          element={
            authService.isAuthenticated() 
              ? <Navigate to="/dashboard" replace /> 
              : <Navigate to="/login" replace />
          } 
        />

        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Productos */}
        <Route
          path="/productos"
          element={
            <ProtectedRoute>
              <ProductosList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/productos/nuevo"
          element={
            <ProtectedRoute>
              <ProductoForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/productos/editar/:id"
          element={
            <ProtectedRoute>
              <ProductoForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/productos/:id"
          element={
            <ProtectedRoute>
              <ProductoDetalle />
            </ProtectedRoute>
          }
        />

        {/* Ventas */}
        <Route
          path="/ventas"
          element={
            <ProtectedRoute>
              <VentasList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ventas/nueva"
          element={
            <ProtectedRoute>
              <VentaForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ventas/:id"
          element={
            <ProtectedRoute>
              <VentaDetalle />
            </ProtectedRoute>
          }
        />

        {/* Usuarios - Solo admin */}
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute requiredRole="admin">
              <UsuariosList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usuarios/nuevo"
          element={
            <ProtectedRoute requiredRole="admin">
              <UsuarioForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usuarios/editar/:id"
          element={
            <ProtectedRoute requiredRole="admin">
              <UsuarioForm />
            </ProtectedRoute>
          }
        />

        {/* Reportes */}
        <Route
          path="/reportes"
          element={
            <ProtectedRoute>
              <Reportes />
            </ProtectedRoute>
          }
        />

        {/* Roles - Solo admin */}
        <Route
          path="/roles"
          element={
            <ProtectedRoute requiredRole="admin">
              <RolesList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles/nuevo"
          element={
            <ProtectedRoute requiredRole="admin">
              <RolForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles/editar/:id"
          element={
            <ProtectedRoute requiredRole="admin">
              <RolForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roles/ver/:nombre"
          element={
            <ProtectedRoute requiredRole="admin">
              <RolDetalle />
            </ProtectedRoute>
          }
        />

        {/* Categorías */}
        <Route
          path="/categorias"
          element={
            <ProtectedRoute>
              <CategoriasList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categorias/nueva"
          element={
            <ProtectedRoute>
              <CategoriaForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categorias/editar/:id"
          element={
            <ProtectedRoute>
              <CategoriaForm />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '100vh',
              textAlign: 'center',
              padding: '20px',
            }}>
              <div style={{ fontSize: '72px', marginBottom: '20px' }}>🔍</div>
              <h1 style={{ color: '#2d3748', marginBottom: '10px' }}>
                404 - Página no encontrada
              </h1>
              <p style={{ color: '#718096', marginBottom: '20px' }}>
                La página que buscas no existe
              </p>
              <button
                onClick={() => window.location.href = '/dashboard'}
                style={{
                  padding: '12px 24px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                }}
              >
                Ir al Dashboard
              </button>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;