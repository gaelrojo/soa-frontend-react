import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import rolesService from '../../services/rolesService';
import './RolForm.css';

const RolForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Cambiar de 'nombre' a 'id'
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditMode);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    permisos: [], // Array en lugar de objeto
  });

  const [errors, setErrors] = useState({});

  // Permisos disponibles organizados por módulo
  const permisosDisponibles = {
    usuarios: ['usuarios.crear', 'usuarios.editar', 'usuarios.eliminar', 'usuarios.listar'],
    productos: ['productos.crear', 'productos.editar', 'productos.eliminar', 'productos.listar', 'productos.buscar'],
    ventas: ['ventas.crear', 'ventas.editar', 'ventas.cancelar', 'ventas.eliminar', 'ventas.listar', 'ventas.listar_propias', 'ventas.reportes'],
    roles: ['roles.crear', 'roles.editar', 'roles.eliminar', 'roles.listar', 'roles.asignar', 'roles.modificar'],
    reportes: ['reportes.generar', 'reportes.exportar', 'reportes.listar'],
    configuracion: ['configuracion.modificar', 'configuracion.listar'],
  };

  useEffect(() => {
    console.log('useEffect - isEditMode:', isEditMode, 'ID:', id);
    if (isEditMode) {
      loadRol();
    }
  }, [id]);

  const loadRol = async () => {
    console.log('loadRol - ID recibido:', id);
    setLoadingData(true);
    
    const result = await rolesService.getById(id);
    console.log('loadRol - Resultado de getById:', result);
    
    if (result.success) {
      const rolData = result.data;
      console.log('loadRol - Datos del rol:', rolData);
      
      const formDataNuevo = {
        nombre: rolData.nombre || rolData.slug || '',
        descripcion: rolData.descripcion || '',
        permisos: Array.isArray(rolData.permisos) ? rolData.permisos : [],
      };
      
      console.log('loadRol - FormData a establecer:', formDataNuevo);
      setFormData(formDataNuevo);
    } else {
      console.error('loadRol - Error:', result.message);
      setError(result.message);
    }
    setLoadingData(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePermisoChange = (permiso) => {
    setFormData(prev => {
      const permisos = [...prev.permisos];
      const index = permisos.indexOf(permiso);
      
      if (index > -1) {
        // Si existe, quitarlo
        permisos.splice(index, 1);
      } else {
        // Si no existe, agregarlo
        permisos.push(permiso);
      }
      
      return { ...prev, permisos };
    });
  };

  const toggleModuloCompleto = (modulo) => {
    const permisosModulo = permisosDisponibles[modulo];
    const todosMarcados = permisosModulo.every(p => formData.permisos.includes(p));
    
    setFormData(prev => {
      let permisos = [...prev.permisos];
      
      if (todosMarcados) {
        // Quitar todos los permisos del módulo
        permisos = permisos.filter(p => !permisosModulo.includes(p));
      } else {
        // Agregar todos los permisos del módulo
        permisosModulo.forEach(p => {
          if (!permisos.includes(p)) {
            permisos.push(p);
          }
        });
      }
      
      return { ...prev, permisos };
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre del rol es requerido';
    } else if (formData.nombre.length < 3) {
      newErrors.nombre = 'Mínimo 3 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const result = isEditMode 
      ? await rolesService.update(id, formData)
      : await rolesService.create(formData);
    
    if (result.success) {
      setSuccess(isEditMode ? '¡Rol actualizado!' : '¡Rol creado!');
      setTimeout(() => {
        navigate('/roles');
      }, 1500);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const getModuloInfo = (modulo) => {
    const info = {
      ventas: { icon: '💰', label: 'Ventas', description: 'Gestión de ventas y punto de venta' },
      productos: { icon: '📦', label: 'Productos', description: 'Catálogo de productos e inventario' },
      usuarios: { icon: '👥', label: 'Usuarios', description: 'Gestión de usuarios del sistema' },
      roles: { icon: '🔐', label: 'Roles', description: 'Administración de roles y permisos' },
      reportes: { icon: '📊', label: 'Reportes', description: 'Estadísticas y exportación' },
    };
    return info[modulo] || { icon: '📋', label: modulo, description: '' };
  };

  const contarPermisosActivos = () => {
    return formData.permisos.length;
  };

  if (loadingData) {
    return (
      <div className="rol-form-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando rol...</p>
          <p style={{ fontSize: '12px', opacity: 0.7 }}>ID: {id}</p>
        </div>
      </div>
    );
  }

  // Mostrar error si hay y estamos en modo edición pero no hay datos
  if (isEditMode && error && !formData.nombre) {
    return (
      <div className="rol-form-container">
        <div className="rol-form-header">
          <button className="btn-back" onClick={() => navigate('/roles')}>
            ← Volver
          </button>
        </div>
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
        <div style={{ textAlign: 'center', padding: '40px', background: '#fff', borderRadius: '12px' }}>
          <p>No se pudo cargar el rol. ID: {id}</p>
          <button onClick={() => navigate('/roles')} style={{ marginTop: '20px' }}>
            Volver a Roles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rol-form-container">
      <div className="rol-form-header">
        <button className="btn-back" onClick={() => navigate('/roles')}>
          ← Volver
        </button>
        <div className="header-title">
          <h1>{isEditMode ? '✏️ Editar Rol' : '➕ Nuevo Rol'}</h1>
          <p>{isEditMode ? 'Modifica los permisos del rol' : 'Crea un nuevo rol personalizado'}</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span>✅</span>
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rol-form-main">
        {/* Información Básica */}
        <div className="form-section-rol">
          <div className="section-header-rol">
            <div className="section-icon-rol">🔐</div>
            <h3>Información del Rol</h3>
          </div>

          <div className="form-fields-basic">
            <div className="form-field-rol">
              <label htmlFor="nombre">
                Nombre del Rol <span className="required">*</span>
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className={`field-input-rol ${errors.nombre ? 'input-error' : ''}`}
                placeholder="gerente, supervisor, cajero..."
                disabled={loading || isEditMode}
              />
              {errors.nombre && <span className="error-msg">{errors.nombre}</span>}
            </div>

            <div className="form-field-rol">
              <label htmlFor="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className="field-textarea-rol"
                placeholder="Describe las responsabilidades de este rol..."
                rows="3"
                disabled={loading}
              />
            </div>
          </div>

          <div className="permisos-summary-box">
            <div className="summary-icon">✅</div>
            <div className="summary-content">
              <strong>Permisos Activos</strong>
              <p>{contarPermisosActivos()} permisos seleccionados</p>
            </div>
          </div>
        </div>

        {/* Matriz de Permisos */}
        <div className="form-section-rol">
          <div className="section-header-rol">
            <div className="section-icon-rol">🎯</div>
            <h3>Permisos por Módulo</h3>
          </div>

          <div className="permisos-grid">
            {Object.entries(permisosDisponibles).map(([modulo, permisos]) => {
              const moduloInfo = getModuloInfo(modulo);
              const todosMarcados = permisos.every(p => formData.permisos.includes(p));
              
              return (
                <div key={modulo} className="permiso-modulo-card">
                  <div className="modulo-header">
                    <div className="modulo-title">
                      <span className="modulo-icon">{moduloInfo.icon}</span>
                      <div className="modulo-info">
                        <h4>{moduloInfo.label}</h4>
                        <p>{moduloInfo.description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn-toggle-all ${todosMarcados ? 'active' : ''}`}
                      onClick={() => toggleModuloCompleto(modulo)}
                    >
                      {todosMarcados ? '✅ Todos' : '⬜ Ninguno'}
                    </button>
                  </div>

                  <div className="permisos-checkboxes">
                    {permisos.map((permiso) => {
                      const isChecked = formData.permisos.includes(permiso);
                      // Extraer nombre del permiso (ej: "usuarios.crear" -> "crear")
                      const nombrePermiso = permiso.split('.')[1] || permiso;
                      
                      return (
                        <label key={permiso} className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handlePermisoChange(permiso)}
                            disabled={loading}
                          />
                          <span className="checkbox-custom"></span>
                          <span className="checkbox-text">{nombrePermiso}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="form-actions-rol">
          <button
            type="button"
            className="btn-cancel-rol"
            onClick={() => navigate('/roles')}
            disabled={loading}
          >
            ✕ Cancelar
          </button>
          <button
            type="submit"
            className="btn-submit-rol"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                {isEditMode ? 'Actualizando...' : 'Creando...'}
              </>
            ) : (
              <>{isEditMode ? '✅ Guardar Cambios' : '➕ Crear Rol'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RolForm;