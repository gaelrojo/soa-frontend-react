import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './RolDetalle.css';

const RolDetalle = () => {
  const navigate = useNavigate();
  const { nombre } = useParams();

  // Datos de ejemplo del rol
  const rolesData = {
    admin: {
      nombre: 'admin',
      descripcion: 'Administrador del sistema con acceso total',
      icon: '👑',
      color: '#e53e3e',
      permisos: {
        ventas: { crear: true, leer: true, actualizar: true, eliminar: true },
        productos: { crear: true, leer: true, actualizar: true, eliminar: true },
        usuarios: { crear: true, leer: true, actualizar: true, eliminar: true },
        roles: { crear: true, leer: true, actualizar: true, eliminar: true },
        reportes: { leer: true, exportar: true },
      },
    },
    vendedor: {
      nombre: 'vendedor',
      descripcion: 'Vendedor del negocio',
      icon: '💰',
      color: '#48bb78',
      permisos: {
        ventas: { crear: true, leer: true, actualizar: false, eliminar: false },
        productos: { crear: false, leer: true, actualizar: false, eliminar: false },
        usuarios: { crear: false, leer: false, actualizar: false, eliminar: false },
        roles: { crear: false, leer: false, actualizar: false, eliminar: false },
        reportes: { leer: true, exportar: false },
      },
    },
    almacen: {
      nombre: 'almacen',
      descripcion: 'Encargado de almacén e inventario',
      icon: '📦',
      color: '#667eea',
      permisos: {
        ventas: { crear: false, leer: true, actualizar: false, eliminar: false },
        productos: { crear: true, leer: true, actualizar: true, eliminar: false },
        usuarios: { crear: false, leer: false, actualizar: false, eliminar: false },
        roles: { crear: false, leer: false, actualizar: false, eliminar: false },
        reportes: { leer: true, exportar: false },
      },
    },
  };

  const rol = rolesData[nombre] || rolesData.vendedor;

  const getModuloIcon = (modulo) => {
    const icons = {
      ventas: '💰',
      productos: '📦',
      usuarios: '👥',
      roles: '🔐',
      reportes: '📊',
    };
    return icons[modulo] || '📋';
  };

  const contarPermisos = (permisos) => {
    let activos = 0;
    let total = 0;
    Object.values(permisos).forEach(modulo => {
      Object.values(modulo).forEach(permiso => {
        total++;
        if (permiso) activos++;
      });
    });
    return { activos, total };
  };

  const stats = contarPermisos(rol.permisos);

  return (
    <div className="rol-detalle-container">
      <div className="rol-detalle-header">
        <button className="btn-back" onClick={() => navigate('/roles')}>
          ← Volver a Roles
        </button>
      </div>

      <div className="rol-hero" style={{ background: rol.color }}>
        <div className="rol-hero-icon">{rol.icon}</div>
        <div className="rol-hero-info">
          <h1>{rol.nombre}</h1>
          <p>{rol.descripcion}</p>
        </div>
        <div className="rol-hero-badge">Rol del Sistema</div>
      </div>

      <div className="rol-detalle-stats">
        <div className="detalle-stat-card">
          <div className="detalle-stat-icon">✅</div>
          <div className="detalle-stat-info">
            <span className="detalle-stat-label">Permisos Activos</span>
            <span className="detalle-stat-value">{stats.activos}</span>
          </div>
        </div>

        <div className="detalle-stat-card">
          <div className="detalle-stat-icon">📋</div>
          <div className="detalle-stat-info">
            <span className="detalle-stat-label">Total Permisos</span>
            <span className="detalle-stat-value">{stats.total}</span>
          </div>
        </div>

        <div className="detalle-stat-card">
          <div className="detalle-stat-icon">📊</div>
          <div className="detalle-stat-info">
            <span className="detalle-stat-label">Porcentaje</span>
            <span className="detalle-stat-value">
              {((stats.activos / stats.total) * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      <div className="permisos-matrix">
        <h2>📋 Matriz de Permisos</h2>
        <div className="matrix-grid">
          {Object.entries(rol.permisos).map(([modulo, permisos]) => (
            <div key={modulo} className="matrix-module">
              <div className="matrix-module-header">
                <span className="matrix-module-icon">{getModuloIcon(modulo)}</span>
                <h3>{modulo.charAt(0).toUpperCase() + modulo.slice(1)}</h3>
              </div>
              <div className="matrix-permissions">
                {Object.entries(permisos).map(([accion, tiene]) => (
                  <div key={accion} className={`matrix-permission ${tiene ? 'granted' : 'denied'}`}>
                    <span className="permission-icon">{tiene ? '✅' : '❌'}</span>
                    <span className="permission-name">{accion}</span>
                    <span className="permission-status">
                      {tiene ? 'Permitido' : 'Denegado'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="capabilities-section">
        <h2>🎯 Capacidades del Rol</h2>
        <div className="capabilities-grid">
          {rol.nombre === 'admin' && (
            <>
              <div className="capability-card">
                <div className="capability-icon">🔓</div>
                <h4>Acceso Total</h4>
                <p>Administrador tiene acceso completo a todas las funcionalidades del sistema</p>
              </div>
              <div className="capability-card">
                <div className="capability-icon">👥</div>
                <h4>Gestión de Usuarios</h4>
                <p>Puede crear, modificar y eliminar usuarios del sistema</p>
              </div>
              <div className="capability-card">
                <div className="capability-icon">🔐</div>
                <h4>Gestión de Roles</h4>
                <p>Control total sobre roles y permisos del sistema</p>
              </div>
            </>
          )}
          {rol.nombre === 'vendedor' && (
            <>
              <div className="capability-card">
                <div className="capability-icon">💰</div>
                <h4>Registrar Ventas</h4>
                <p>Puede crear nuevas ventas y ver el historial</p>
              </div>
              <div className="capability-card">
                <div className="capability-icon">📦</div>
                <h4>Consultar Productos</h4>
                <p>Acceso de solo lectura al catálogo de productos</p>
              </div>
              <div className="capability-card">
                <div className="capability-icon">📊</div>
                <h4>Ver Reportes</h4>
                <p>Puede visualizar reportes de ventas y estadísticas</p>
              </div>
            </>
          )}
          {rol.nombre === 'almacen' && (
            <>
              <div className="capability-card">
                <div className="capability-icon">📦</div>
                <h4>Gestión de Productos</h4>
                <p>Crear y actualizar productos en el inventario</p>
              </div>
              <div className="capability-card">
                <div className="capability-icon">📊</div>
                <h4>Control de Stock</h4>
                <p>Administrar niveles de inventario y stock</p>
              </div>
              <div className="capability-card">
                <div className="capability-icon">👀</div>
                <h4>Consultar Ventas</h4>
                <p>Visualizar ventas para control de inventario</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RolDetalle;