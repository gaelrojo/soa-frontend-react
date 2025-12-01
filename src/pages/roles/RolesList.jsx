import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import rolesService from '../../services/rolesService';
import './RolesList.css';

const RolesList = () => {
  const navigate = useNavigate();
  
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Roles predeterminados del sistema
  const rolesDefault = [
    {
      nombre: 'admin',
      descripcion: 'Administrador del sistema',
      icon: '👑',
      color: '#e53e3e',
      permisos: {
        ventas: { crear: true, leer: true, actualizar: true, eliminar: true },
        productos: { crear: true, leer: true, actualizar: true, eliminar: true },
        usuarios: { crear: true, leer: true, actualizar: true, eliminar: true },
        roles: { crear: true, leer: true, actualizar: true, eliminar: true },
        reportes: { leer: true, exportar: true },
      },
      usuariosCount: 0,
      isSystem: true,
    },
    {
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
      usuariosCount: 0,
      isSystem: true,
    },
    {
      nombre: 'almacen',
      descripcion: 'Encargado de almacén',
      icon: '📦',
      color: '#667eea',
      permisos: {
        ventas: { crear: false, leer: true, actualizar: false, eliminar: false },
        productos: { crear: true, leer: true, actualizar: true, eliminar: false },
        usuarios: { crear: false, leer: false, actualizar: false, eliminar: false },
        roles: { crear: false, leer: false, actualizar: false, eliminar: false },
        reportes: { leer: true, exportar: false },
      },
      usuariosCount: 0,
      isSystem: true,
    },
  ];

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    setLoading(true);
    setError('');
    
    const result = await rolesService.getAll();
    
    // Debug: ver qué devuelve la API
    console.log('Respuesta de rolesService.getAll():', result);
    
    if (result.success) {
      // Validar que result.data sea un array
      const rolesData = Array.isArray(result.data) ? result.data : [];
      
      console.log('rolesData procesado:', rolesData);
      
      if (rolesData.length === 0) {
        // Si no hay roles en la API, usar los por defecto
        console.log('No hay roles en API, usando defaults');
        setRoles(rolesDefault);
      } else {
        // Enriquecer roles con información visual
        const rolesEnriquecidos = rolesData.map(rol => {
          // Usar slug o nombre, lo que esté disponible
          const nombreRol = rol.nombre || rol.slug || 'sin-nombre';
          
          return {
            ...rol,
            nombre: nombreRol, // Asegurar que siempre haya nombre
            icon: getRolIcon(nombreRol),
            color: getRolColor(nombreRol),
            isSystem: ['admin', 'administrador', 'vendedor', 'almacen'].includes(nombreRol.toLowerCase()),
          };
        });
        console.log('Roles enriquecidos:', rolesEnriquecidos);
        setRoles(rolesEnriquecidos);
      }
    } else {
      console.error('Error al cargar roles:', result.message);
      setError(result.message);
      // Fallback a roles por defecto si falla
      setRoles(rolesDefault);
    }
    
    setLoading(false);
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar rol "${nombre}"?`)) return;
    
    const result = await rolesService.delete(id);
    if (result.success) {
      alert('Rol eliminado exitosamente');
      loadRoles(); // Recargar lista
    } else {
      alert('Error: ' + result.message);
    }
  };

  const getRolIcon = (nombre) => {
    const iconos = {
      admin: '👑',
      vendedor: '💰',
      almacen: '📦',
    };
    return iconos[nombre.toLowerCase()] || '🔐';
  };

  const getRolColor = (nombre) => {
    const colores = {
      admin: '#e53e3e',
      vendedor: '#48bb78',
      almacen: '#667eea',
    };
    return colores[nombre.toLowerCase()] || '#667eea';
  };

  const contarPermisos = (permisos) => {
    if (!permisos) return 0;
    
    // Si es un array (como viene de tu API)
    if (Array.isArray(permisos)) {
      return permisos.length;
    }
    
    // Si es un objeto (formato antiguo)
    let total = 0;
    Object.values(permisos).forEach(modulo => {
      if (typeof modulo === 'object') {
        Object.values(modulo).forEach(permiso => {
          if (permiso) total++;
        });
      }
    });
    return total;
  };

  if (loading) {
    return (
      <div className="roles-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando roles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="roles-container">
      <div className="roles-header">
        <button className="btn-back" onClick={() => navigate('/dashboard')}>
          ← Dashboard
        </button>
        <div className="header-title">
          <h1>🔐 Gestión de Roles y Permisos</h1>
          <p>Administra los roles del sistema y sus permisos</p>
        </div>
        <button className="btn-nuevo-rol" onClick={() => navigate('/roles/nuevo')}>
          ➕ Nuevo Rol
        </button>
      </div>

      {error && (
        <div className="error-alert">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <div className="roles-info-banner">
        <div className="banner-icon">ℹ️</div>
        <div className="banner-content">
          <strong>Roles del Sistema</strong>
          <p>Los roles predeterminados (Admin, Vendedor, Almacén) son parte del sistema y no se pueden eliminar. Define los permisos específicos para cada rol.</p>
        </div>
      </div>

      <div className="roles-grid">
        {roles.map((rol, index) => (
          <div 
            key={index} 
            className="rol-card"
            style={{ borderColor: rol.color }}
          >
            <div className="rol-card-header" style={{ background: rol.color }}>
              <div className="rol-icon">{rol.icon}</div>
              <div className="rol-header-info">
                <h3>{rol.nombre}</h3>
                <p>{rol.descripcion}</p>
              </div>
              {rol.isSystem && (
                <div className="system-badge">Sistema</div>
              )}
            </div>

            <div className="rol-card-body">
              <div className="rol-stats">
                <div className="stat-item">
                  <span className="stat-icon">✅</span>
                  <div className="stat-info">
                    <span className="stat-label">Permisos</span>
                    <span className="stat-value">{contarPermisos(rol.permisos)}</span>
                  </div>
                </div>
                <div className="stat-item">
                  <span className="stat-icon">👥</span>
                  <div className="stat-info">
                    <span className="stat-label">Usuarios</span>
                    <span className="stat-value">{rol.usuariosCount}</span>
                  </div>
                </div>
              </div>

              <div className="permisos-summary">
                <h4>Permisos asignados:</h4>
                <div className="modulos-tags">
                  {Array.isArray(rol.permisos) ? (
                    // Si es array, mostrar primeros 5 permisos
                    rol.permisos.slice(0, 5).map((permiso, idx) => (
                      <span key={idx} className="modulo-tag">
                        {permiso}
                      </span>
                    ))
                  ) : (
                    // Si es objeto (formato antiguo)
                    Object.entries(rol.permisos || {}).map(([modulo, permisos]) => {
                      const tienePermisos = typeof permisos === 'object' 
                        ? Object.values(permisos).some(p => p)
                        : permisos;
                      return tienePermisos ? (
                        <span key={modulo} className="modulo-tag">
                          {modulo}
                        </span>
                      ) : null;
                    })
                  )}
                  {Array.isArray(rol.permisos) && rol.permisos.length > 5 && (
                    <span className="modulo-tag">
                      +{rol.permisos.length - 5} más
                    </span>
                  )}
                </div>
              </div>

              <div className="permisos-detail">
                <h4>Detalles:</h4>
                {Array.isArray(rol.permisos) ? (
                  // Mostrar lista de permisos como badges
                  <div className="permiso-badges">
                    {rol.permisos.map((permiso, idx) => (
                      <span key={idx} className="permiso-badge activo">
                        ✅ {permiso}
                      </span>
                    ))}
                  </div>
                ) : (
                  // Formato antiguo con objeto
                  Object.entries(rol.permisos || {}).map(([modulo, permisos]) => (
                    <div key={modulo} className="permiso-module">
                      <strong>{modulo.charAt(0).toUpperCase() + modulo.slice(1)}</strong>
                      <div className="permiso-badges">
                        {typeof permisos === 'object' && Object.entries(permisos).map(([accion, tiene]) => (
                          <span 
                            key={accion} 
                            className={`permiso-badge ${tiene ? 'activo' : 'inactivo'}`}
                          >
                            {tiene ? '✅' : '❌'} {accion}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rol-card-actions">
              <button 
                className="btn-ver-detalle"
                onClick={() => navigate(`/roles/ver/${rol._id}`)}
              >
                👁️ Ver Detalles
              </button>
              { (
                <>
                  <button 
                    className="btn-editar-rol"
                    onClick={() => navigate(`/roles/editar/${rol._id}`)}
                  >
                    ✏️ Editar
                  </button>
                 
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RolesList;