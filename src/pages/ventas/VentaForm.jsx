import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ventasService from '../../services/ventasService';
import productosService from '../../services/productosService';
import usuariosService from '../../services/usuariosService';
import './VentaForm.css';

const VentaForm = () => {
  const navigate = useNavigate();
  
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [carrito, setCarrito] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoriaFilter, setCategoriaFilter] = useState('');

  const [ventaData, setVentaData] = useState({
    metodoPago: 'efectivo',
    notas: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoadingData(true);
    
    try {
      const productosResult = await productosService.getAll();
      if (productosResult.success) {
        const productosDisponibles = productosResult.data.filter(p => p.stock > 0);
        setProductos(productosDisponibles);
        
        // Extraer categorías únicas
        const cats = [...new Set(productosResult.data
          .filter(p => p.categoria?.nombre)
          .map(p => p.categoria.nombre))];
        setCategorias(cats);
      }

      const profileResult = await usuariosService.getProfile();
      if (profileResult.success) {
        setUserProfile(profileResult.data);
      }
    } catch (err) {
      setError('Error al cargar datos');
    } finally {
      setLoadingData(false);
    }
  };

  const productosFiltrados = productos.filter(producto => {
    const matchSearch = producto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       producto.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategoria = !categoriaFilter || producto.categoria?.nombre === categoriaFilter;
    return matchSearch && matchCategoria;
  });

  const agregarAlCarrito = (producto) => {
    const itemExistente = carrito.find(item => item.producto_id === producto.productoId);
    
    if (itemExistente) {
      if (itemExistente.cantidad >= producto.stock) {
        alert(`Stock máximo disponible: ${producto.stock} unidades`);
        return;
      }
      setCarrito(carrito.map(item =>
        item.producto_id === producto.productoId
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        producto_id: producto.productoId,
        productoNombre: producto.nombre,
        cantidad: 1,
        precio_unitario: producto.precio,
        imagenUrl: producto.imagenUrl,
      }]);
    }
  };

  const actualizarCantidad = (productoId, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      eliminarDelCarrito(productoId);
      return;
    }

    const producto = productos.find(p => p.productoId === productoId);
    if (nuevaCantidad > producto.stock) {
      alert(`Stock máximo disponible: ${producto.stock} unidades`);
      return;
    }

    setCarrito(carrito.map(item =>
      item.producto_id === productoId ? { ...item, cantidad: nuevaCantidad } : item
    ));
  };

  const eliminarDelCarrito = (productoId) => {
    setCarrito(carrito.filter(item => item.producto_id !== productoId));
  };

  const calcularSubtotal = (item) => {
    return item.cantidad * item.precio_unitario;
  };

  const calcularTotal = () => {
    return carrito.reduce((sum, item) => sum + calcularSubtotal(item), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (carrito.length === 0) {
      alert('Agrega productos al carrito');
      return;
    }

    setLoading(true);
    setError('');

    const ventaPayload = {
      total: calcularTotal(),
      estado: 'completada',
      metodoPago: ventaData.metodoPago,
      vendedorNombre: userProfile?.nombreCompleto || userProfile?.username || 'Vendedor',
      vendedorEmail: userProfile?.email || '',
      notas: ventaData.notas || null,
      items: carrito.map(item => ({
        producto_id: item.producto_id,
        productoNombre: item.productoNombre,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
      })),
    };

    const result = await ventasService.create(ventaPayload);
    
    if (result.success) {
      setSuccess('¡Venta registrada exitosamente!');
      setTimeout(() => navigate('/ventas'), 1500);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  };

  if (loadingData) {
    return (
      <div className="venta-form-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando productos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="venta-form-container">
      <div className="form-header">
        <div className="header-info">
          <h1>🛒 Nueva Venta</h1>
          <p>Punto de Venta - Selecciona productos</p>
        </div>
        <button className="btn-back" onClick={() => navigate('/ventas')}>
          ← Cancelar
        </button>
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

      <div className="venta-content">
        {/* Productos */}
        <div className="productos-section">
          <div className="section-header">
            <h2>📦 Productos Disponibles</h2>
            <span className="productos-count">{productosFiltrados.length} productos</span>
          </div>

          <div className="filtros-container">
            <input
              type="text"
              placeholder="🔍 Buscar producto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <select
              value={categoriaFilter}
              onChange={(e) => setCategoriaFilter(e.target.value)}
              className="categoria-select"
            >
              <option value="">📂 Todas las categorías</option>
              {categorias.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="productos-grid">
            {productosFiltrados.length === 0 ? (
              <div className="no-productos">
                <p>😕 No se encontraron productos</p>
              </div>
            ) : (
              productosFiltrados.map(producto => (
                <div key={producto.productoId} className="producto-card">
                  {producto.imagenUrl ? (
                    <div className="producto-imagen">
                      <img 
                        src={producto.imagenUrl} 
                        alt={producto.nombre}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  ) : (
                    <div className="producto-imagen-placeholder">
                      <span>📦</span>
                    </div>
                  )}
                  
                  <div className="producto-info">
                    <h4>{producto.nombre}</h4>
                    <p className="producto-categoria">{producto.categoria?.nombre}</p>
                    <div className="producto-footer">
                      <span className="producto-precio">{formatPrice(producto.precio)}</span>
                      <span className="producto-stock">Stock: {producto.stock}</span>
                    </div>
                  </div>
                  
                  <button
                    className="btn-agregar"
                    onClick={() => agregarAlCarrito(producto)}
                  >
                    + Agregar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Carrito */}
        <div className="carrito-section">
          <div className="section-header">
            <h2>🛒 Carrito</h2>
            <span className="items-badge">{carrito.length} items</span>
          </div>

          {carrito.length === 0 ? (
            <div className="carrito-vacio">
              <div className="carrito-icon">🛒</div>
              <p>El carrito está vacío</p>
              <span>Agrega productos para comenzar</span>
            </div>
          ) : (
            <>
              <div className="carrito-items">
                {carrito.map(item => (
                  <div key={item.producto_id} className="carrito-item">
                    {item.imagenUrl && (
                      <div className="item-imagen">
                        <img 
                          src={item.imagenUrl} 
                          alt={item.productoNombre}
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      </div>
                    )}
                    
                    <div className="item-detalles">
                      <h4>{item.productoNombre}</h4>
                      <p className="item-precio-unitario">{formatPrice(item.precio_unitario)} c/u</p>
                    </div>

                    <div className="item-acciones">
                      <div className="cantidad-controls">
                        <button onClick={() => actualizarCantidad(item.producto_id, item.cantidad - 1)}>
                          −
                        </button>
                        <span className="cantidad-display">{item.cantidad}</span>
                        <button onClick={() => actualizarCantidad(item.producto_id, item.cantidad + 1)}>
                          +
                        </button>
                      </div>
                      
                      <div className="item-subtotal">
                        {formatPrice(calcularSubtotal(item))}
                      </div>
                      
                      <button
                        className="btn-eliminar-item"
                        onClick={() => eliminarDelCarrito(item.producto_id)}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="venta-form">
                <div className="form-group">
                  <label htmlFor="metodoPago">💳 Método de Pago</label>
                  <select
                    id="metodoPago"
                    name="metodoPago"
                    value={ventaData.metodoPago}
                    onChange={(e) => setVentaData({...ventaData, metodoPago: e.target.value})}
                    className="form-select"
                    disabled={loading}
                  >
                    <option value="efectivo">💵 Efectivo</option>
                    <option value="tarjeta">💳 Tarjeta</option>
                    <option value="transferencia">🏦 Transferencia</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="notas">📝 Notas (opcional)</label>
                  <textarea
                    id="notas"
                    name="notas"
                    value={ventaData.notas}
                    onChange={(e) => setVentaData({...ventaData, notas: e.target.value})}
                    className="form-textarea"
                    placeholder="Información adicional..."
                    rows="3"
                    disabled={loading}
                  />
                </div>

                <div className="total-section">
                  <span className="total-label">Total a Pagar</span>
                  <span className="total-amount">{formatPrice(calcularTotal())}</span>
                </div>

                <button
                  type="submit"
                  className="btn-finalizar"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="spinner-small"></div>
                      Procesando...
                    </>
                  ) : (
                    <>✅ Finalizar Venta</>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VentaForm;