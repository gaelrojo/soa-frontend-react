import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import productosService from '../../services/productosService';
import './ProductoDetalle.css';

const ProductoDetalle = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducto();
  }, [id]);

  const loadProducto = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await productosService.getById(id);
      
      if (result.success) {
        setProducto(result.data);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Error al cargar el producto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'AGOTADO', class: 'agotado' };
    if (stock < 10) return { text: 'STOCK BAJO', class: 'bajo' };
    return { text: 'DISPONIBLE', class: 'disponible' };
  };

  if (loading) {
    return (
      <div className="producto-detalle-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando producto...</p>
        </div>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="producto-detalle-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Error al cargar el producto</h2>
          <p>{error || 'Producto no encontrado'}</p>
          <button 
            className="btn-back"
            onClick={() => navigate('/productos')}
          >
            ← Volver a Productos
          </button>
        </div>
      </div>
    );
  }

  const stockStatus = getStockStatus(producto.stock);

  return (
    <div className="producto-detalle-container">
      {/* Header */}
      <div className="detalle-header">
        <button 
          className="btn-back"
          onClick={() => navigate('/productos')}
        >
          ← Volver a Productos
        </button>
        <h1>Detalle del Producto</h1>
      </div>

      {/* Contenido Principal */}
      <div className="detalle-content">
        {/* Columna Izquierda - Imagen */}
        <div className="detalle-imagen-section">
          {producto.imagenUrl ? (
            <div className="detalle-imagen-container">
              <img 
                src={producto.imagenUrl} 
                alt={producto.nombre}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/400x400?text=Sin+Imagen';
                }}
              />
            </div>
          ) : (
            <div className="detalle-imagen-placeholder">
              <span>📦</span>
              <p>Sin imagen disponible</p>
            </div>
          )}

          {/* Badge de Stock */}
          <div className={`stock-badge-large ${stockStatus.class}`}>
            {stockStatus.text}
          </div>
        </div>

        {/* Columna Derecha - Información */}
        <div className="detalle-info-section">
          {/* Título y Categoría */}
          <div className="detalle-title-section">
            <h2 className="detalle-nombre">{producto.nombre}</h2>
            {producto.categoria && (
              <span className="detalle-categoria-tag">
                📂 {producto.categoria.nombre}
              </span>
            )}
          </div>

          {/* Precio */}
          <div className="detalle-precio-section">
            <span className="detalle-precio-label">Precio</span>
            <span className="detalle-precio-value">
              {formatPrice(producto.precio)}
            </span>
          </div>

          {/* Descripción */}
          {producto.descripcion && (
            <div className="detalle-descripcion">
              <h3>Descripción</h3>
              <p>{producto.descripcion}</p>
            </div>
          )}

          {/* Información Detallada */}
          <div className="detalle-info-grid">
            <div className="info-card">
              <div className="info-icon">🔢</div>
              <div className="info-content">
                <span className="info-label">ID del Producto</span>
                <span className="info-value">{producto.productoId}</span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">📦</div>
              <div className="info-content">
                <span className="info-label">Stock Disponible</span>
                <span className="info-value" style={{ 
                  color: producto.stock === 0 ? '#e53e3e' : 
                         producto.stock < 10 ? '#dd6b20' : '#38a169',
                  fontWeight: 'bold'
                }}>
                  {producto.stock} unidades
                </span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">📂</div>
              <div className="info-content">
                <span className="info-label">ID de Categoría</span>
                <span className="info-value">{producto.categoriaId}</span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">
                {producto.activo ? '✅' : '❌'}
              </div>
              <div className="info-content">
                <span className="info-label">Estado</span>
                <span className="info-value">
                  {producto.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">📅</div>
              <div className="info-content">
                <span className="info-label">Fecha de Creación</span>
                <span className="info-value info-value-small">
                  {formatDate(producto.fechaCreacion)}
                </span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">🔄</div>
              <div className="info-content">
                <span className="info-label">Última Actualización</span>
                <span className="info-value info-value-small">
                  {formatDate(producto.fechaActualizacion)}
                </span>
              </div>
            </div>
          </div>

          {/* Información de Categoría */}
          {producto.categoria && (
            <div className="detalle-categoria-info">
              <h3>Información de la Categoría</h3>
              <div className="categoria-info-content">
                <div className="categoria-info-row">
                  <span className="categoria-info-label">Nombre:</span>
                  <span className="categoria-info-value">
                    {producto.categoria.nombre}
                  </span>
                </div>
                {producto.categoria.descripcion && (
                  <div className="categoria-info-row">
                    <span className="categoria-info-label">Descripción:</span>
                    <span className="categoria-info-value">
                      {producto.categoria.descripcion}
                    </span>
                  </div>
                )}
                <div className="categoria-info-row">
                  <span className="categoria-info-label">Estado:</span>
                  <span className="categoria-info-value">
                    {producto.categoria.activo ? '✅ Activa' : '❌ Inactiva'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Botones de Acción */}
          <div className="detalle-actions">
            <button 
              className="btn-action btn-primary"
              onClick={() => alert('Funcionalidad de editar en desarrollo')}
            >
              ✏️ Editar Producto
            </button>
            <button 
              className="btn-action btn-secondary"
              onClick={() => navigate('/productos')}
            >
              📋 Ver Todos los Productos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductoDetalle;