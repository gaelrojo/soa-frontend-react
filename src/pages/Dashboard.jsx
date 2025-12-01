import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import ventasService from '../services/ventasService';
import productosService from '../services/productosService';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  
  const [loading, setLoading] = useState(true);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [stats, setStats] = useState({
    totalVentas: 0,
    ventasHoy: 0,
    totalProductos: 0,
    productosStockBajoCount: 0,
    montoTotal: 0,
    montoHoy: 0,
    ventasRecientes: [],
    productosStockBajo: [],
  });

  // Definir acciones rápidas
  const allActions = [
    {
      title: 'Nueva Venta',
      description: 'Registrar transacción',
      icon: '➕',
      className: 'action-venta',
      onClick: () => navigate('/ventas/nueva'),
      roles: ['admin', 'vendedor'],
    },
    {
      title: 'Ver Productos',
      description: 'Gestionar inventario',
      icon: '📦',
      className: 'action-productos',
      onClick: () => navigate('/productos'),
      roles: ['admin', 'vendedor', 'almacen'],
    },
    {
      title: 'Ver Ventas',
      description: 'Historial completo',
      icon: '💰',
      className: 'action-ventas-list',
      onClick: () => navigate('/ventas'),
      roles: ['admin', 'vendedor'],
    },
    {
      title: 'Usuarios',
      description: 'Gestionar equipo',
      icon: '👥',
      className: 'action-usuarios',
      onClick: () => navigate('/usuarios'),
      roles: ['admin'],
    },
    {
      title: 'Roles',
      description: 'Permisos y accesos',
      icon: '🔐',
      className: 'action-roles',
      onClick: () => navigate('/roles'),
      roles: ['admin'],
    },
    {
      title: 'Reportes',
      description: 'Estadísticas avanzadas',
      icon: '📊',
      className: 'action-reportes',
      onClick: () => navigate('/reportes'),
      roles: ['admin', 'vendedor'],
    },
    {
      title: 'Nuevo Producto',
      description: 'Agregar al catálogo',
      icon: '📦',
      className: 'action-nuevo-producto',
      onClick: () => navigate('/productos/nuevo'),
      roles: ['admin', 'almacen'],
    },
    {
      title: 'Categorías',
      description: 'Organizar productos',
      icon: '📂',
      className: 'action-categorias',
      onClick: () => navigate('/categorias'),
      roles: ['admin', 'almacen'],
    },
  ];

  // Filtrar acciones según rol del usuario
  const availableActions = allActions.filter(action => 
    action.roles.includes(user?.rol)
  );

  const itemsPerPage = 4;
  const totalPages = Math.ceil(availableActions.length / itemsPerPage);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    
    try {
      const totalVentasResult = await ventasService.getTotal();
      const ventasResult = await ventasService.getAll();
      const productosResult = await productosService.getAll();
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      let ventasHoy = 0;
      let montoHoy = 0;
      let ventasRecientes = [];
      
      if (ventasResult.success) {
        ventasRecientes = ventasResult.data.slice(0, 5);
        
        ventasResult.data.forEach(venta => {
          const fechaVenta = new Date(venta.fechaVenta || venta.createdAt);
          fechaVenta.setHours(0, 0, 0, 0);
          
          if (fechaVenta.getTime() === hoy.getTime()) {
            ventasHoy++;
            if (venta.estado === 'completada') {
              montoHoy += venta.total;
            }
          }
        });
      }
      
      let productosStockBajo = [];
      if (productosResult.success) {
        productosStockBajo = productosResult.data
          .filter(p => p.stock > 0 && p.stock <= 10)
          .slice(0, 5);
      }
      
      setStats({
        totalVentas: ventasResult.success ? ventasResult.data.length : 0,
        ventasHoy,
        totalProductos: productosResult.success ? productosResult.data.length : 0,
        productosStockBajoCount: productosStockBajo.length,
        montoTotal: totalVentasResult.success ? totalVentasResult.data.total : 0,
        montoHoy,
        ventasRecientes,
        productosStockBajo,
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('es-MX', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '🌅 Buenos días';
    if (hour < 18) return '☀️ Buenas tardes';
    return '🌙 Buenas noches';
  };

  const getStockClass = (stock) => {
    if (stock === 0) return 'stock-agotado';
    if (stock <= 5) return 'stock-critico';
    if (stock <= 10) return 'stock-bajo';
    return 'stock-normal';
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'completada': return '✅';
      case 'cancelada': return '❌';
      case 'pendiente': return '⏳';
      default: return '📋';
    }
  };

  const handlePrevPage = () => {
    setCarouselIndex((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNextPage = () => {
    setCarouselIndex((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  const getCurrentPageActions = () => {
    const start = carouselIndex * itemsPerPage;
    const end = start + itemsPerPage;
    return availableActions.slice(start, end);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-loading">
          <div className="spinner-large"></div>
          <p>Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-user-info">
          <h1>{getGreeting()}, {user?.username || 'Usuario'}!</h1>
          <p>Bienvenido al Sistema de Gestión de Ventas</p>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          🚪 Cerrar Sesión
        </button>
      </div>

      <div className="dashboard-stats-grid">
        <div className="stat-card-dash stat-ventas">
          <div className="stat-icon-dash">💰</div>
          <div className="stat-content-dash">
            <span className="stat-label-dash">Ventas Totales</span>
            <span className="stat-value-dash">{stats.totalVentas}</span>
            <span className="stat-trend-dash">{stats.ventasHoy} ventas hoy</span>
          </div>
        </div>

        <div className="stat-card-dash stat-monto">
          <div className="stat-icon-dash">💵</div>
          <div className="stat-content-dash">
            <span className="stat-label-dash">Monto Total</span>
            <span className="stat-value-money-dash">{formatPrice(stats.montoTotal)}</span>
            <span className="stat-trend-dash">Hoy: {formatPrice(stats.montoHoy)}</span>
          </div>
        </div>

        <div className="stat-card-dash stat-productos">
          <div className="stat-icon-dash">📦</div>
          <div className="stat-content-dash">
            <span className="stat-label-dash">Total Productos</span>
            <span className="stat-value-dash">{stats.totalProductos}</span>
            <span className="stat-trend-dash">En catálogo</span>
          </div>
        </div>

        <div className="stat-card-dash stat-stock">
          <div className="stat-icon-dash">⚠️</div>
          <div className="stat-content-dash">
            <span className="stat-label-dash">Stock Bajo</span>
            <span className="stat-value-dash">{stats.productosStockBajoCount}</span>
            <span className="stat-trend-dash">Requieren atención</span>
          </div>
        </div>
      </div>

      {/* Carrusel de Acciones Rápidas */}
      <div className="quick-actions-section">
        <div className="quick-actions-header">
          <h2>⚡ Acciones Rápidas</h2>
          <div className="carousel-controls">
            <button 
              className="carousel-btn carousel-prev" 
              onClick={handlePrevPage}
              disabled={totalPages <= 1}
            >
              ←
            </button>
            <span className="carousel-indicator">
              {carouselIndex + 1} / {totalPages}
            </span>
            <button 
              className="carousel-btn carousel-next" 
              onClick={handleNextPage}
              disabled={totalPages <= 1}
            >
              →
            </button>
          </div>
        </div>

        <div className="carousel-wrapper">
          <div className="quick-actions-carousel">
            {getCurrentPageActions().map((action, index) => (
              <button
                key={index}
                className={`quick-action-card ${action.className}`}
                onClick={action.onClick}
              >
                <div className="action-icon">{action.icon}</div>
                <div className="action-text">
                  <h3>{action.title}</h3>
                  <p>{action.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {totalPages > 1 && (
          <div className="carousel-dots">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                className={`carousel-dot ${index === carouselIndex ? 'active' : ''}`}
                onClick={() => setCarouselIndex(index)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-content-grid">
        <div className="dashboard-card card-ventas-recientes">
          <div className="card-header-dash">
            <h3>📊 Ventas Recientes</h3>
            <button className="btn-ver-mas" onClick={() => navigate('/ventas')}>Ver todas →</button>
          </div>
          <div className="card-content-dash">
            {stats.ventasRecientes.length === 0 ? (
              <div className="empty-card-state"><p>No hay ventas registradas</p></div>
            ) : (
              <div className="ventas-list-dash">
                {stats.ventasRecientes.map((venta) => (
                  <div key={venta._id} className="venta-item-dash" onClick={() => navigate(`/ventas/${venta._id}`)}>
                    <div className="venta-info-dash">
                      <span className="venta-id-dash">#{venta._id.slice(-6).toUpperCase()}</span>
                      <span className="venta-vendedor-dash">{venta.vendedor_id?.nombreCompleto || venta.vendedorNombre}</span>
                      <span className="venta-fecha-dash">{formatDate(venta.fechaVenta || venta.createdAt)}</span>
                    </div>
                    <div className="venta-monto-dash">
                      <span className="estado-icon-dash">{getEstadoIcon(venta.estado)}</span>
                      <span className="monto-valor-dash">{formatPrice(venta.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-card card-stock-bajo">
          <div className="card-header-dash">
            <h3>⚠️ Stock Bajo</h3>
            <button className="btn-ver-mas" onClick={() => navigate('/productos')}>Ver todos →</button>
          </div>
          <div className="card-content-dash">
            {stats.productosStockBajo.length === 0 ? (
              <div className="empty-card-state success"><p>✅ Todo en orden</p></div>
            ) : (
              <div className="productos-list-dash">
                {stats.productosStockBajo.map((producto) => (
                  <div key={producto.productoId} className="producto-item-dash" onClick={() => navigate(`/productos/${producto.productoId}`)}>
                    <div className="producto-info-dash">
                      <span className="producto-nombre-dash">{producto.nombre}</span>
                      <span className="producto-categoria-dash">{producto.categoria?.nombre}</span>
                    </div>
                    <div className={`stock-badge-dash ${getStockClass(producto.stock)}`}>
                      {producto.stock} unidades
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;