import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import usuariosService from '../../services/usuariosService';
import './UsuariosList.css';

const UsuariosList = () => {
  const navigate = useNavigate();
  
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadUsuarios();
  }, []);

  const loadUsuarios = async () => {
    setLoading(true);
    const result = await usuariosService.getAll();
    
    if (result.success) {
      setUsuarios(result.data);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleDelete = async (id, username) => {
    if (!window.confirm(`¿Eliminar usuario ${username}?`)) return;

    const result = await usuariosService.delete(id);
    if (result.success) {
      alert('Usuario eliminado');
      loadUsuarios();
    } else {
      alert('Error: ' + result.message);
    }
  };

  const usuariosFiltrados = usuarios.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.nombreCompleto?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRolBadge = (rol) => {
    const classes = {
      admin: 'rol-admin',
      vendedor: 'rol-vendedor',
      almacen: 'rol-almacen',
    };
    return classes[rol] || 'rol-default';
  };

  if (loading) {
    return (
      <div className="usuarios-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="usuarios-container">
      <div className="usuarios-header">
        <button className="btn-back" onClick={() => navigate('/dashboard')}>
          ← Dashboard
        </button>
        <div className="header-title">
          <h1>👥 Gestión de Usuarios</h1>
          <p>Administra los usuarios del sistema</p>
        </div>
        <button className="btn-nuevo-usuario" onClick={() => navigate('/usuarios/nuevo')}>
          ➕ Nuevo Usuario
        </button>
      </div>

      {error && <div className="error-alert"><span>⚠️</span><span>{error}</span></div>}

      <div className="usuarios-filtros">
        <input
          type="text"
          placeholder="🔍 Buscar usuario..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-usuarios-input"
        />
      </div>

      {usuariosFiltrados.length === 0 ? (
        <div className="empty-usuarios">
          <div className="empty-icon">👥</div>
          <h3>No se encontraron usuarios</h3>
          <button onClick={() => navigate('/usuarios/nuevo')}>➕ Crear Primer Usuario</button>
        </div>
      ) : (
        <div className="usuarios-grid">
          {usuariosFiltrados.map((usuario) => (
            <div key={usuario._id} className="usuario-card">
              <div className="usuario-card-header">
                <div className="usuario-avatar">{usuario.nombreCompleto?.charAt(0) || usuario.username.charAt(0)}</div>
                <span className={`rol-badge ${getRolBadge(usuario.rol)}`}>{usuario.rol}</span>
              </div>
              
              <div className="usuario-card-body">
                <h3>{usuario.nombreCompleto || usuario.username}</h3>
                <p className="usuario-username">@{usuario.username}</p>
                <p className="usuario-email">📧 {usuario.email}</p>
                {usuario.telefono && <p className="usuario-telefono">📱 {usuario.telefono}</p>}
                
                <div className="usuario-estado">
                  {usuario.activo ? (
                    <span className="estado-activo">✅ Activo</span>
                  ) : (
                    <span className="estado-inactivo">❌ Inactivo</span>
                  )}
                </div>
              </div>

              <div className="usuario-card-actions">
                <button className="btn-editar" onClick={() => navigate(`/usuarios/editar/${usuario._id}`)}>✏️ Editar</button>
                <button className="btn-eliminar" onClick={() => handleDelete(usuario._id, usuario.username)}>🗑️ Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UsuariosList;