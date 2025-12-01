import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ventasService from '../../services/ventasService';
import authService from '../../services/authService';
import './VentasList.css';

const VentasList = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  
  const [ventas, setVentas] = useState([]);
  const [totalVentas, setTotalVentas] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [filters, setFilters] = useState({
    fechaInicio: '',
    fechaFin: '',
    verSoloMisVentas: false,
  });

  useEffect(() => {
    loadData();
  }, [filters.verSoloMisVentas]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    
    try {
      let ventasResult;
      if (filters.verSoloMisVentas) {
        ventasResult = await ventasService.getMySales();
      } else {
        ventasResult = await ventasService.getAll();
      }
      
      if (ventasResult.success) {
        setVentas(ventasResult.data);
      } else {
        setError(ventasResult.message);
      }

      const totalResult = await ventasService.getTotal();
      if (totalResult.success) {
        setTotalVentas(totalResult.data.total || 0);
      }
    } catch (err) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBuscarPorFecha = async () => {
    if (!filters.fechaInicio || !filters.fechaFin) {
      alert('Debes seleccionar ambas fechas');
      return;
    }

    setLoading(true);
    const result = await ventasService.getByDateRange(filters.fechaInicio, filters.fechaFin);
    
    if (result.success) {
      setVentas(result.data);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleClearFilters = () => {
    setFilters({
      fechaInicio: '',
      fechaFin: '',
      verSoloMisVentas: false,
    });
    loadData();
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEstadoClass = (estado) => {
    switch (estado) {
      case 'completada': return 'estado-completada';
      case 'cancelada': return 'estado-cancelada';
      case 'pendiente': return 'estado-pendiente';
      default: return '';
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'completada': return '✅';
      case 'cancelada': return '❌';
      case 'pendiente': return '⏳';
      default: return '📋';
    }
  };

  const getMetodoPagoIcon = (metodo) => {
    switch (metodo) {
      case 'efectivo': return '💵';
      case 'tarjeta': return '💳';
      case 'transferencia': return '🏦';
      default: return '💰';
    }
  };

  const calcularTotal = () => {
    return ventas.reduce((sum, venta) => sum + (venta.total || 0), 0);
  };

  const calcularVentasCompletadas = () => {
    return ventas.filter(v => v.estado === 'completada').length;
  };

  if (loading) {
    return (
      <div className="ventas-list-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando ventas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ventas-list-container">
      {/* Header */}
      <div className="ventas-header-main">
        <button className="btn-back-main" onClick={() => navigate('/dashboard')}>
          ← Dashboard
        </button>
        <div className="header-title-section">
          <h1>💰 Gestión de Ventas</h1>
          <p>Administra y visualiza todas las transacciones</p>
        </div>
        <button className="btn-nueva-venta-main" onClick={() => navigate('/ventas/nueva')}>
          ➕ Nueva Venta
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-cards-grid">
        <div className="stats-card card-ventas">
          <div className="stats-icon-box">
            <div className="stats-icon">📊</div>
          </div>
          <div className="stats-content">
            <div className="stats-label">Total Ventas</div>
            <div className="stats-value">{ventas.length}</div>
            <div className="stats-badge">
              {calcularVentasCompletadas()} completadas
            </div>
          </div>
        </div>

        <div className="stats-card card-monto">
          <div className="stats-icon-box">
            <div className="stats-icon">💵</div>
          </div>
          <div className="stats-content">
            <div className="stats-label">Monto Periodo</div>
            <div className="stats-value-money">{formatPrice(calcularTotal())}</div>
            <div className="stats-badge">Vista actual</div>
          </div>
        </div>

        <div className="stats-card card-total">
          <div className="stats-icon-box">
            <div className="stats-icon">💰</div>
          </div>
          <div className="stats-content">
            <div className="stats-label">Total General</div>
            <div className="stats-value-money">{formatPrice(totalVentas)}</div>
            <div className="stats-badge">Histórico</div>
          </div>
        </div>

        <div className="stats-card card-promedio">
          <div className="stats-icon-box">
            <div className="stats-icon">📈</div>
          </div>
          <div className="stats-content">
            <div className="stats-label">Promedio</div>
            <div className="stats-value-money">
              {ventas.length > 0 ? formatPrice(calcularTotal() / ventas.length) : '$0.00'}
            </div>
            <div className="stats-badge">Por venta</div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="filtros-section">
        <div className="filtros-header-section">
          <h3>🔍 Filtros</h3>
          <label className="switch-filter">
            <input
              type="checkbox"
              name="verSoloMisVentas"
              checked={filters.verSoloMisVentas}
              onChange={handleFilterChange}
            />
            <span className="switch-label">Ver solo mis ventas</span>
          </label>
        </div>

        <div className="filtros-grid">
          <div className="filter-input-group">
            <label>📅 Fecha Inicio</label>
            <input
              type="date"
              name="fechaInicio"
              value={filters.fechaInicio}
              onChange={handleFilterChange}
              className="filter-date-input"
            />
          </div>

          <div className="filter-input-group">
            <label>📅 Fecha Fin</label>
            <input
              type="date"
              name="fechaFin"
              value={filters.fechaFin}
              onChange={handleFilterChange}
              className="filter-date-input"
            />
          </div>

          <div className="filter-actions-group">
            <button
              className="btn-search-filter"
              onClick={handleBuscarPorFecha}
              disabled={!filters.fechaInicio || !filters.fechaFin}
            >
              🔍 Buscar
            </button>
            {(filters.fechaInicio || filters.fechaFin) && (
              <button className="btn-clear-filter" onClick={handleClearFilters}>
                ✕ Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="error-alert">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Content */}
      {ventas.length === 0 ? (
        <div className="empty-ventas-state">
          <div className="empty-ventas-icon">💰</div>
          <h3>No hay ventas registradas</h3>
          <p>No se encontraron ventas con los filtros seleccionados</p>
          <button className="btn-crear-primera" onClick={() => navigate('/ventas/nueva')}>
            ➕ Registrar Primera Venta
          </button>
        </div>
      ) : (
        <div className="ventas-cards-grid">
          {ventas.map((venta) => (
            <div key={venta._id} className="venta-card-premium">
              <div className="venta-card-top">
                <div className="venta-numero-box">
                  <span className="venta-label">Venta</span>
                  <span className="venta-numero">#{venta._id.slice(-6).toUpperCase()}</span>
                </div>
                <span className={`venta-estado ${getEstadoClass(venta.estado)}`}>
                  {getEstadoIcon(venta.estado)} {venta.estado}
                </span>
              </div>

              <div className="venta-card-content">
                <div className="venta-info-item">
                  <div className="item-icon-wrapper">
                    <span className="item-icon">📅</span>
                  </div>
                  <div className="item-details">
                    <span className="item-label">Fecha</span>
                    <span className="item-value">{formatDate(venta.fechaVenta || venta.createdAt)}</span>
                  </div>
                </div>

                <div className="venta-info-item">
                  <div className="item-icon-wrapper">
                    <span className="item-icon">👤</span>
                  </div>
                  <div className="item-details">
                    <span className="item-label">Vendedor</span>
                    <span className="item-value">{venta.vendedor_id?.nombreCompleto || venta.vendedorNombre}</span>
                  </div>
                </div>

                <div className="venta-info-item">
                  <div className="item-icon-wrapper">
                    <span className="item-icon">{getMetodoPagoIcon(venta.metodoPago)}</span>
                  </div>
                  <div className="item-details">
                    <span className="item-label">Método de Pago</span>
                    <span className="item-value method-capitalize">{venta.metodoPago}</span>
                  </div>
                </div>

                <div className="venta-total-highlight">
                  <span className="highlight-label">Total</span>
                  <span className="highlight-value">{formatPrice(venta.total)}</span>
                </div>
              </div>

              <div className="venta-card-actions">
                <button
                  className="btn-view-detail"
                  onClick={() => navigate(`/ventas/${venta._id}`)}
                >
                  👁️ Ver Detalle Completo
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VentasList;