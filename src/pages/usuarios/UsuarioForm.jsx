import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import usuariosService from '../../services/usuariosService';
import './UsuarioForm.css';

const UsuarioForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditMode);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    nombreCompleto: '',
    telefono: '',
    rol: 'vendedor',
    activo: true,
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      loadUsuario();
    }
  }, [id]);

  const loadUsuario = async () => {
    setLoadingData(true);
    const result = await usuariosService.getById(id);
    
    if (result.success) {
      const usuario = result.data;
      setFormData({
        username: usuario.username,
        email: usuario.email,
        password: '',
        nombreCompleto: usuario.nombreCompleto || '',
        telefono: usuario.telefono || '',
        rol: usuario.rol,
        activo: usuario.activo,
      });
    } else {
      setError(result.message);
    }
    setLoadingData(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'El nombre de usuario es requerido';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Mínimo 3 caracteres';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!isEditMode) {
      if (!formData.password) {
        newErrors.password = 'La contraseña es requerida';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Mínimo 6 caracteres';
      }
    } else {
      if (formData.password && formData.password.length < 6) {
        newErrors.password = 'Mínimo 6 caracteres';
      }
    }

    if (!formData.nombreCompleto.trim()) {
      newErrors.nombreCompleto = 'El nombre completo es requerido';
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

    const dataToSend = {
      username: formData.username,
      email: formData.email,
      nombreCompleto: formData.nombreCompleto,
      telefono: formData.telefono || null,
      rol: formData.rol,
      activo: formData.activo,
    };

    if (formData.password) {
      dataToSend.password = formData.password;
    }

    let result;
    if (isEditMode) {
      result = await usuariosService.update(id, dataToSend);
    } else {
      result = await usuariosService.create(dataToSend);
    }

    if (result.success) {
      setSuccess(isEditMode ? '¡Usuario actualizado exitosamente!' : '¡Usuario creado exitosamente!');
      setTimeout(() => {
        navigate('/usuarios');
      }, 1500);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const getRolInfo = (rol) => {
    const info = {
      admin: { icon: '👑', label: 'Administrador', color: '#e53e3e', description: 'Acceso completo al sistema' },
      vendedor: { icon: '💰', label: 'Vendedor', color: '#48bb78', description: 'Gestión de ventas y productos' },
      almacen: { icon: '📦', label: 'Almacén', color: '#667eea', description: 'Gestión de inventario' },
    };
    return info[rol] || info.vendedor;
  };

  if (loadingData) {
    return (
      <div className="usuario-form-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando usuario...</p>
        </div>
      </div>
    );
  }

  const rolInfo = getRolInfo(formData.rol);

  return (
    <div className="usuario-form-container">
      <div className="usuario-form-header-main">
        <button className="btn-back-form" onClick={() => navigate('/usuarios')}>
          ← Volver
        </button>
        <div className="header-title-form">
          <h1>{isEditMode ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}</h1>
          <p>{isEditMode ? 'Actualiza la información del usuario' : 'Registra un nuevo usuario en el sistema'}</p>
        </div>
      </div>

      {error && (
        <div className="alert-form alert-error-form">
          <span className="alert-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert-form alert-success-form">
          <span className="alert-icon">✅</span>
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="usuario-form-main">
        {/* Sección: Información de Acceso */}
        <div className="form-section-card">
          <div className="section-header-card">
            <div className="section-icon">🔐</div>
            <h3>Credenciales de Acceso</h3>
          </div>
          
          <div className="form-fields-grid">
            <div className="form-field-group">
              <label htmlFor="username" className="field-label">
                Nombre de Usuario <span className="required-mark">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className={`field-input ${errors.username ? 'field-input-error' : ''}`}
                  placeholder="usuario123"
                  disabled={loading}
                />
              </div>
              {errors.username && <span className="field-error-msg">{errors.username}</span>}
            </div>

            <div className="form-field-group">
              <label htmlFor="email" className="field-label">
                Correo Electrónico <span className="required-mark">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">📧</span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`field-input ${errors.email ? 'field-input-error' : ''}`}
                  placeholder="usuario@ejemplo.com"
                  disabled={loading}
                />
              </div>
              {errors.email && <span className="field-error-msg">{errors.email}</span>}
            </div>

            <div className="form-field-group full-width">
              <label htmlFor="password" className="field-label">
                Contraseña {isEditMode && '(dejar vacío para no cambiar)'}
                {!isEditMode && <span className="required-mark">*</span>}
              </label>
              <div className="input-wrapper">
                <span className="input-icon">🔑</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`field-input ${errors.password ? 'field-input-error' : ''}`}
                  placeholder={isEditMode ? 'Nueva contraseña (opcional)' : 'Mínimo 6 caracteres'}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.password && <span className="field-error-msg">{errors.password}</span>}
            </div>
          </div>
        </div>

        {/* Sección: Información Personal */}
        <div className="form-section-card">
          <div className="section-header-card">
            <div className="section-icon">📋</div>
            <h3>Datos Personales</h3>
          </div>
          
          <div className="form-fields-grid">
            <div className="form-field-group">
              <label htmlFor="nombreCompleto" className="field-label">
                Nombre Completo <span className="required-mark">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">✍️</span>
                <input
                  type="text"
                  id="nombreCompleto"
                  name="nombreCompleto"
                  value={formData.nombreCompleto}
                  onChange={handleChange}
                  className={`field-input ${errors.nombreCompleto ? 'field-input-error' : ''}`}
                  placeholder="Juan Pérez García"
                  disabled={loading}
                />
              </div>
              {errors.nombreCompleto && <span className="field-error-msg">{errors.nombreCompleto}</span>}
            </div>

            <div className="form-field-group">
              <label htmlFor="telefono" className="field-label">
                Teléfono
              </label>
              <div className="input-wrapper">
                <span className="input-icon">📱</span>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  className="field-input"
                  placeholder="5551234567"
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sección: Rol y Permisos */}
        <div className="form-section-card">
          <div className="section-header-card">
            <div className="section-icon">🔐</div>
            <h3>Rol y Permisos</h3>
          </div>
          
          <div className="form-fields-grid">
            <div className="form-field-group">
              <label htmlFor="rol" className="field-label">
                Rol del Usuario <span className="required-mark">*</span>
              </label>
              <select
                id="rol"
                name="rol"
                value={formData.rol}
                onChange={handleChange}
                className="field-select"
                disabled={loading}
              >
                <option value="vendedor">💰 Vendedor</option>
                <option value="admin">👑 Administrador</option>
                <option value="almacen">📦 Almacén</option>
              </select>
            </div>

            <div className="rol-info-card" style={{ borderColor: rolInfo.color }}>
              <div className="rol-info-icon" style={{ background: rolInfo.color }}>
                {rolInfo.icon}
              </div>
              <div className="rol-info-content">
                <strong>{rolInfo.label}</strong>
                <p>{rolInfo.description}</p>
              </div>
            </div>
          </div>

          <div className="estado-toggle-card">
            <div className="toggle-info">
              <label className="toggle-label">Estado del Usuario</label>
              <p className="toggle-description">
                {formData.activo 
                  ? '✅ El usuario puede iniciar sesión en el sistema' 
                  : '❌ El usuario no podrá iniciar sesión'}
              </p>
            </div>
            <label className="switch-toggle">
              <input
                type="checkbox"
                name="activo"
                checked={formData.activo}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="slider-toggle"></span>
            </label>
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="form-actions-bar">
          <button
            type="button"
            className="btn-cancel-form"
            onClick={() => navigate('/usuarios')}
            disabled={loading}
          >
            ✕ Cancelar
          </button>
          <button
            type="submit"
            className="btn-submit-form"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner-small"></div>
                {isEditMode ? 'Actualizando...' : 'Creando...'}
              </>
            ) : (
              <>{isEditMode ? '✅ Guardar Cambios' : '➕ Crear Usuario'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UsuarioForm;