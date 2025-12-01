import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ventasService from '../../services/ventasService';
import './VentaDetalle.css';

const VentaDetalle = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [venta, setVenta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadVenta();
  }, [id]);

  const loadVenta = async () => {
    setLoading(true);
    const result = await ventasService.getById(id);
    
    if (result.success) {
      setVenta(result.data);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleCancelarVenta = async () => {
    if (!window.confirm('¿Estás seguro de cancelar esta venta?')) return;

    const motivo = prompt('Motivo de cancelación:');
    if (!motivo) return;

    setUpdating(true);
    const result = await ventasService.update(id, {
      estado: 'cancelada',
      notas: `${venta.notas || ''}\n\nCANCELADA: ${motivo}`,
    });

    if (result.success) {
      setVenta(result.data);
      alert('Venta cancelada exitosamente');
    } else {
      alert('Error al cancelar venta: ' + result.message);
    }
    setUpdating(false);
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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'completada': return '✅';
      case 'cancelada': return '❌';
      case 'pendiente': return '⏳';
      default: return '📋';
    }
  };

  const getEstadoClass = (estado) => {
    switch (estado) {
      case 'completada': return 'estado-completada';
      case 'cancelada': return 'estado-cancelada';
      case 'pendiente': return 'estado-pendiente';
      default: return '';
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

  if (loading) {
    return (
      <div className="venta-detalle-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando venta...</p>
        </div>
      </div>
    );
  }

  if (error || !venta) {
    return (
      <div className="venta-detalle-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Error al cargar venta</h2>
          <p>{error || 'Venta no encontrada'}</p>
          <button className="btn-volver" onClick={() => navigate('/ventas')}>
            ← Volver a Ventas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="venta-detalle-container">
      {/* Header */}
      <div className="detalle-header-card">
        <button className="btn-back-header" onClick={() => navigate('/ventas')}>
          ← Volver
        </button>
        <div className="header-content">
          <div className="header-info">
            <h1>📄 Venta #{venta._id.slice(-8).toUpperCase()}</h1>
            <p>{formatDate(venta.fechaVenta || venta.createdAt)}</p>
          </div>
          <div className="header-badge">
            <span className={`estado-badge-large ${getEstadoClass(venta.estado)}`}>
              {getEstadoIcon(venta.estado)} {venta.estado.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="detalle-grid">
        {/* Información Principal */}
        <div className="info-principal-card">
          <h3>ℹ️ Información de la Venta</h3>
          
          <div className="info-rows">
            <div className="info-row">
              <div className="info-icon-wrapper">👤</div>
              <div className="info-content">
                <span className="info-label">Vendedor</span>
                <strong>{venta.vendedor_id?.nombreCompleto || venta.vendedorNombre}</strong>
                <p className="info-secondary">{venta.vendedor_id?.email || venta.vendedorEmail}</p>
              </div>
            </div>

            <div className="info-row">
              <div className="info-icon-wrapper">{getMetodoPagoIcon(venta.metodoPago)}</div>
              <div className="info-content">
                <span className="info-label">Método de Pago</span>
                <strong className="metodo-pago-text">{venta.metodoPago}</strong>
              </div>
            </div>

            <div className="info-row highlight">
              <div className="info-icon-wrapper">💰</div>
              <div className="info-content">
                <span className="info-label">Total de la Venta</span>
                <strong className="total-venta-text">{formatPrice(venta.total)}</strong>
              </div>
            </div>

            {venta.notas && (
              <div className="notas-box">
                <span className="notas-label">📝 Notas</span>
                <p>{venta.notas}</p>
              </div>
            )}
          </div>
        </div>

        {/* Productos */}
        <div className="productos-card-detalle">
          <h3>📦 Productos Vendidos ({venta.items?.length || 0})</h3>
          
          <div className="productos-lista-detalle">
            {venta.items?.map((item, index) => (
              <div key={index} className="producto-item-detalle">
                <div className="producto-numero">#{index + 1}</div>
                <div className="producto-info-detalle">
                  <h4>{item.productoNombre}</h4>
                  <p className="producto-id">ID: {item.producto_id}</p>
                </div>
                <div className="producto-cantidad-detalle">
                  <span className="cantidad-label">Cantidad</span>
                  <strong>{item.cantidad}</strong>
                </div>
                <div className="producto-precio-detalle">
                  <span className="precio-label">Precio Unit.</span>
                  <strong>{formatPrice(item.precio_unitario)}</strong>
                </div>
                <div className="producto-subtotal-detalle">
                  <span className="subtotal-label">Subtotal</span>
                  <strong>{formatPrice(item.cantidad * item.precio_unitario)}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="total-final-box">
            <span>TOTAL DE LA VENTA</span>
            <strong>{formatPrice(venta.total)}</strong>
          </div>
        </div>
      </div>

      {/* Acciones */}
      {venta.estado === 'completada' && (
        <div className="acciones-footer">
          <button
            className="btn-cancelar-venta"
            onClick={handleCancelarVenta}
            disabled={updating}
          >
            {updating ? (
              <>
                <div className="spinner-small"></div>
                Cancelando...
              </>
            ) : (
              <>❌ Cancelar Venta</>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default VentaDetalle;