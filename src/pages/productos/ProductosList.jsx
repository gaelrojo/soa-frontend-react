import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import productosService from '../../services/productosService';
import categoriasService from '../../services/categoriasService';
import './ProductosList.css';

const ProductosList = () => {
  const navigate = useNavigate();
  
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  // Filtros
  const [filters, setFilters] = useState({
    search: '',
    categoriaId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (categorias.length > 0) {
      loadProductos();
    }
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const categoriasResult = await categoriasService.getAll();
      if (categoriasResult.success) {
        setCategorias(categoriasResult.data);
      }
      
      await loadProductos();
    } catch (err) {
      setError('Error al cargar datos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadProductos = async () => {
    try {
      let result;
      
      if (filters.categoriaId) {
        result = await productosService.getByCategoria(filters.categoriaId);
      } else {
        result = await productosService.getAll(filters);
      }
      
      if (result.success) {
        let productosData = result.data;
        
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          productosData = productosData.filter(p => 
            p.nombre?.toLowerCase().includes(searchLower) ||
            p.descripcion?.toLowerCase().includes(searchLower)
          );
        }
        
        setProductos(productosData);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Error al cargar productos');
      console.error(err);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      categoriaId: '',
    });
  };

  const handleDeleteClick = (producto) => {
    setDeleteConfirm(producto);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    setDeleting(true);
    const result = await productosService.delete(deleteConfirm.productoId);
    
    if (result.success) {
      // Recargar productos
      await loadProductos();
      setDeleteConfirm(null);
    } else {
      alert(result.message);
    }
    setDeleting(false);
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  };

  const getStockColor = (stock) => {
    if (stock === 0) return '#e53e3e';
    if (stock < 10) return '#dd6b20';
    return '#38a169';
  };

  const getCategoriaName = (producto) => {
    if (producto.categoria && producto.categoria.nombre) {
      return producto.categoria.nombre;
    }
    
    if (producto.categoriaId) {
      const cat = categorias.find(c => c.categoriaId === producto.categoriaId);
      return cat ? cat.nombre : 'Sin categoría';
    }
    
    return 'Sin categoría';
  };

  return (
    <div className="productos-container">
      {/* Modal de Confirmación de Eliminación */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>⚠️ Confirmar Eliminación</h3>
            </div>
            <div className="modal-body">
              <p>¿Estás seguro de que deseas eliminar el producto?</p>
              <div className="delete-product-info">
                <strong>{deleteConfirm.nombre}</strong>
                <span>ID: {deleteConfirm.productoId}</span>
              </div>
              <p className="warning-text">Esta acción no se puede deshacer.</p>
            </div>
            <div className="modal-actions">
              <button
                className="btn-modal btn-cancel"
                onClick={handleDeleteCancel}
                disabled={deleting}
              >
                Cancelar
              </button>
              <button
                className="btn-modal btn-delete"
                onClick={handleDeleteConfirm}
                disabled={deleting}
              >
                {deleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="productos-header">
        <div>
          <h1>📦 Catálogo de Productos</h1>
          <p>Gestiona el inventario de productos</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn-create"
            onClick={() => navigate('/productos/nuevo')}
          >
            ➕ Nuevo Producto
          </button>
          <button 
            className="btn-back"
            onClick={() => navigate('/dashboard')}
          >
            ← Volver al Dashboard
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="productos-filters">
        <div className="filter-group">
          <input
            type="text"
            name="search"
            placeholder="🔍 Buscar productos..."
            value={filters.search}
            onChange={handleFilterChange}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <select
            name="categoriaId"
            value={filters.categoriaId}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">📂 Todas las categorías</option>
            {categorias.map(cat => (
              <option key={cat.categoriaId} value={cat.categoriaId}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        {(filters.search || filters.categoriaId) && (
          <button 
            className="btn-clear-filters"
            onClick={handleClearFilters}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Contenido */}
      {error && (
        <div className="error-message">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando productos...</p>
        </div>
      ) : productos.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No hay productos</h3>
          <p>No se encontraron productos con los filtros seleccionados</p>
          <button 
            className="btn-create-empty"
            onClick={() => navigate('/productos/nuevo')}
          >
            ➕ Crear Primer Producto
          </button>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="productos-stats">
            <div className="stat-card">
              <div className="stat-icon">📦</div>
              <div className="stat-content">
                <div className="stat-label">Total Productos</div>
                <div className="stat-value">{productos.length}</div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-label">En Stock</div>
                <div className="stat-value">
                  {productos.filter(p => p.stock > 0).length}
                </div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">⚠️</div>
              <div className="stat-content">
                <div className="stat-label">Stock Bajo</div>
                <div className="stat-value">
                  {productos.filter(p => p.stock > 0 && p.stock < 10).length}
                </div>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">❌</div>
              <div className="stat-content">
                <div className="stat-label">Agotados</div>
                <div className="stat-value">
                  {productos.filter(p => p.stock === 0).length}
                </div>
              </div>
            </div>
          </div>

          {/* Grid de Productos */}
          <div className="productos-grid">
            {productos.map((producto) => (
              <div key={producto.productoId} className="producto-card">
                {producto.imagenUrl && (
                  <div className="producto-image">
                    <img 
                      src={producto.imagenUrl} 
                      alt={producto.nombre}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {producto.stock === 0 && (
                  <div className="stock-badge agotado">AGOTADO</div>
                )}
                {producto.stock > 0 && producto.stock < 10 && (
                  <div className="stock-badge bajo">STOCK BAJO</div>
                )}

                <div className="producto-header">
                  <h3>{producto.nombre}</h3>
                  <span className="categoria-tag">
                    {getCategoriaName(producto)}
                  </span>
                </div>

                {producto.descripcion && (
                  <p className="producto-descripcion">
                    {producto.descripcion}
                  </p>
                )}

                <div className="producto-details">
                  <div className="detail-row">
                    <span className="detail-label">ID:</span>
                    <span className="detail-value">{producto.productoId}</span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="detail-label">Precio:</span>
                    <span className="detail-value price">
                      {formatPrice(producto.precio)}
                    </span>
                  </div>
                  
                  <div className="detail-row">
                    <span className="detail-label">Stock:</span>
                    <span 
                      className="detail-value"
                      style={{ 
                        color: getStockColor(producto.stock),
                        fontWeight: 'bold' 
                      }}
                    >
                      {producto.stock} unidades
                    </span>
                  </div>
                </div>

                <div className="producto-actions">
                  <button 
                    className="btn-producto btn-ver"
                    onClick={() => navigate(`/productos/${producto.productoId}`)}
                  >
                    👁️ Ver
                  </button>
                  <button 
                    className="btn-producto btn-editar"
                    onClick={() => navigate(`/productos/editar/${producto.productoId}`)}
                  >
                    ✏️ Editar
                  </button>
                  <button 
                    className="btn-producto btn-eliminar"
                    onClick={() => handleDeleteClick(producto)}
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ProductosList;