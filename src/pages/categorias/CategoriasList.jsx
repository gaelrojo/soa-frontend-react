import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import categoriasService from '../../services/categoriasService';
import productosService from '../../services/productosService';
import './CategoriasList.css';

const CategoriasList = () => {
  const navigate = useNavigate();
  
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    
    const [categoriasResult, productosResult] = await Promise.all([
      categoriasService.getAll(),
      productosService.getAll(),
    ]);
    
    if (categoriasResult.success) {
      setCategorias(categoriasResult.data);
    } else {
      setError(categoriasResult.message);
    }

    if (productosResult.success) {
      setProductos(productosResult.data);
    }
    
    setLoading(false);
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar categoría "${nombre}"?`)) return;

    const result = await categoriasService.delete(id);
    if (result.success) {
      alert('Categoría eliminada exitosamente');
      loadData();
    } else {
      alert('Error: ' + result.message);
    }
  };

  const contarProductos = (categoriaId) => {
    return productos.filter(p => p.categoriaId === categoriaId).length;
  };

  const categoriasFiltradas = categorias.filter(c =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProductos = productos.length;
  const categoriasActivas = categorias.filter(c => c.activo).length;

  if (loading) {
    return (
      <div className="categorias-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando categorías...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="categorias-container">
      <div className="categorias-header">
        <button className="btn-back" onClick={() => navigate('/dashboard')}>
          ← Dashboard
        </button>
        <div className="header-title">
          <h1>📂 Gestión de Categorías</h1>
          <p>Organiza tus productos por categorías</p>
        </div>
        <button className="btn-nueva-categoria" onClick={() => navigate('/categorias/nueva')}>
          ➕ Nueva Categoría
        </button>
      </div>

      {error && (
        <div className="error-alert">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Estadísticas */}
      <div className="categorias-stats">
        <div className="stat-card-cat">
          <div className="stat-icon-cat">📂</div>
          <div className="stat-content-cat">
            <span className="stat-label-cat">Total Categorías</span>
            <span className="stat-value-cat">{categorias.length}</span>
            <span className="stat-detail-cat">{categoriasActivas} activas</span>
          </div>
        </div>

        <div className="stat-card-cat">
          <div className="stat-icon-cat">📦</div>
          <div className="stat-content-cat">
            <span className="stat-label-cat">Total Productos</span>
            <span className="stat-value-cat">{totalProductos}</span>
            <span className="stat-detail-cat">En todas las categorías</span>
          </div>
        </div>

        <div className="stat-card-cat">
          <div className="stat-icon-cat">📊</div>
          <div className="stat-content-cat">
            <span className="stat-label-cat">Promedio</span>
            <span className="stat-value-cat">
              {categorias.length > 0 ? Math.round(totalProductos / categorias.length) : 0}
            </span>
            <span className="stat-detail-cat">Productos por categoría</span>
          </div>
        </div>
      </div>

      {/* Buscador */}
      <div className="categorias-search">
        <input
          type="text"
          placeholder="🔍 Buscar categoría..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Grid de Categorías */}
      {categoriasFiltradas.length === 0 ? (
        <div className="empty-categorias">
          <div className="empty-icon">📂</div>
          <h3>No se encontraron categorías</h3>
          <p>Crea tu primera categoría para organizar tus productos</p>
          <button onClick={() => navigate('/categorias/nueva')}>
            ➕ Crear Primera Categoría
          </button>
        </div>
      ) : (
        <div className="categorias-grid">
          {categoriasFiltradas.map((categoria) => {
            const cantidadProductos = contarProductos(categoria.categoriaId);
            
            return (
              <div key={categoria.categoriaId} className="categoria-card">
                <div className="categoria-card-header">
                  <div className="categoria-icon">📂</div>
                  <div className="categoria-badge-container">
                    {categoria.activo ? (
                      <span className="badge-activo">✅ Activa</span>
                    ) : (
                      <span className="badge-inactivo">❌ Inactiva</span>
                    )}
                  </div>
                </div>

                <div className="categoria-card-body">
                  <h3>{categoria.nombre}</h3>
                  <p>{categoria.descripcion || 'Sin descripción'}</p>
                  
                  <div className="categoria-stats-inline">
                    <div className="stat-inline">
                      <span className="stat-inline-icon">📦</span>
                      <span className="stat-inline-value">{cantidadProductos}</span>
                      <span className="stat-inline-label">productos</span>
                    </div>
                  </div>
                </div>

                <div className="categoria-card-actions">
                  <button
                    className="btn-editar-cat"
                    onClick={() => navigate(`/categorias/editar/${categoria.categoriaId}`)}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className="btn-eliminar-cat"
                    onClick={() => handleDelete(categoria.categoriaId, categoria.nombre)}
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CategoriasList;