import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import reportesService from '../../services/reportesService';
import exportService from '../../services/exportService';
import './Reportes.css';

const Reportes = () => {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [resumen, setResumen] = useState(null);
  const [productosMasVendidos, setProductosMasVendidos] = useState([]);
  const [ventasPorVendedor, setVentasPorVendedor] = useState([]);
  const [ventasPorMetodo, setVentasPorMetodo] = useState([]);
  const [ventasUltimos7Dias, setVentasUltimos7Dias] = useState([]);

  const [filtros, setFiltros] = useState({
    fechaInicio: '',
    fechaFin: '',
  });

  useEffect(() => {
    loadReportes();
  }, []);

  const loadReportes = async () => {
    setLoading(true);

    const [
      resumenResult,
      productosResult,
      vendedoresResult,
      metodosResult,
      ultimos7DiasResult,
    ] = await Promise.all([
      reportesService.getResumenGeneral(),
      reportesService.getProductosMasVendidos(),
      reportesService.getVentasPorVendedor(),
      reportesService.getVentasPorMetodoPago(),
      reportesService.getVentasUltimos7Dias(),
    ]);

    if (resumenResult.success) setResumen(resumenResult.data);
    if (productosResult.success) setProductosMasVendidos(productosResult.data);
    if (vendedoresResult.success) setVentasPorVendedor(vendedoresResult.data);
    if (metodosResult.success) setVentasPorMetodo(metodosResult.data);
    if (ultimos7DiasResult.success) setVentasUltimos7Dias(ultimos7DiasResult.data);

    setLoading(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  };

  const getMetodoIcon = (metodo) => {
    switch (metodo) {
      case 'efectivo': return '💵';
      case 'tarjeta': return '💳';
      case 'transferencia': return '🏦';
      default: return '💰';
    }
  };

  const calcularPorcentaje = (valor, total) => {
    return total > 0 ? ((valor / total) * 100).toFixed(1) : 0;
  };

 
  const handleExportExcel = (tipo, data) => {
    exportService.exportarExcel(data, tipo);
  };

  if (loading) {
    return (
      <div className="reportes-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando reportes...</p>
        </div>
      </div>
    );
  }

  const maxVentasDia = Math.max(...ventasUltimos7Dias.map(d => d.monto), 1);

  return (
    <div className="reportes-container">
      <div className="reportes-header">
        <button className="btn-back" onClick={() => navigate('/dashboard')}>
          ← Dashboard
        </button>
        <div className="header-title">
          <h1>📊 Reportes y Estadísticas</h1>
          <p>Análisis detallado del desempeño del negocio</p>
        </div>
        <div className="export-buttons">
         
          <button 
            className="btn-export btn-export-excel"
            onClick={() => handleExportExcel('Resumen General', resumen)}
          >
            📊 Exportar Excel
          </button>
        </div>
      </div>

      {/* Resumen General */}
      <div className="stats-overview">
        <div className="stat-card-report stat-ventas-report">
          <div className="stat-icon-report">💰</div>
          <div className="stat-content-report">
            <span className="stat-label-report">Total Ventas</span>
            <span className="stat-value-report">{resumen?.totalVentas || 0}</span>
            <span className="stat-detail-report">
              {resumen?.ventasCompletadas || 0} completadas
            </span>
          </div>
        </div>

        <div className="stat-card-report stat-monto-report">
          <div className="stat-icon-report">💵</div>
          <div className="stat-content-report">
            <span className="stat-label-report">Monto Total</span>
            <span className="stat-value-money-report">{formatPrice(resumen?.montoTotal || 0)}</span>
            <span className="stat-detail-report">
              Hoy: {formatPrice(resumen?.montoHoy || 0)}
            </span>
          </div>
        </div>

        <div className="stat-card-report stat-promedio-report">
          <div className="stat-icon-report">📈</div>
          <div className="stat-content-report">
            <span className="stat-label-report">Promedio por Venta</span>
            <span className="stat-value-money-report">{formatPrice(resumen?.promedioVenta || 0)}</span>
            <span className="stat-detail-report">
              {resumen?.ventasHoy || 0} ventas hoy
            </span>
          </div>
        </div>

        <div className="stat-card-report stat-productos-report">
          <div className="stat-icon-report">📦</div>
          <div className="stat-content-report">
            <span className="stat-label-report">Productos</span>
            <span className="stat-value-report">{resumen?.totalProductos || 0}</span>
            <span className="stat-detail-report">
              {resumen?.productosStockBajo || 0} stock bajo
            </span>
          </div>
        </div>
      </div>

      {/* Gráfica de Últimos 7 Días */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>📈 Ventas de los Últimos 7 Días</h3>
          <div className="chart-export-buttons">
            
            <button 
              className="btn-export-small btn-excel"
              onClick={() => handleExportExcel('Ventas Últimos 7 Días', ventasUltimos7Dias)}
              title="Exportar a Excel"
            >
              📊 Excel
            </button>
          </div>
        </div>
        <div className="bar-chart">
          {ventasUltimos7Dias.map((dia, index) => (
            <div key={index} className="bar-item">
              <div className="bar-wrapper">
                <div 
                  className="bar-fill"
                  style={{ 
                    height: `${(dia.monto / maxVentasDia) * 100}%`,
                  }}
                >
                  <span className="bar-value">{formatPrice(dia.monto)}</span>
                </div>
              </div>
              <div className="bar-label">{dia.fecha}</div>
              <div className="bar-count">{dia.cantidad} ventas</div>
            </div>
          ))}
        </div>
      </div>

      <div className="reportes-grid">
        {/* Productos Más Vendidos */}
        <div className="report-card">
          <div className="report-card-header">
            <h3>🏆 Top 10 Productos Más Vendidos</h3>
            <div className="card-export-buttons">
              
              <button 
                className="btn-export-small btn-excel"
                onClick={() => handleExportExcel('Productos Más Vendidos', productosMasVendidos)}
              >
                📊
              </button>
            </div>
          </div>
          <div className="ranking-list">
            {productosMasVendidos.map((producto, index) => (
              <div key={producto.producto_id} className="ranking-item">
                <div className="ranking-position">{index + 1}</div>
                <div className="ranking-info">
                  <strong>{producto.nombre}</strong>
                  <span>{producto.cantidadVendida} unidades vendidas</span>
                </div>
                <div className="ranking-amount">
                  {formatPrice(producto.totalGenerado)}
                </div>
              </div>
            ))}
            {productosMasVendidos.length === 0 && (
              <div className="empty-report">No hay datos</div>
            )}
          </div>
        </div>

        {/* Ventas por Vendedor */}
        <div className="report-card">
          <div className="report-card-header">
            <h3>👥 Ranking de Vendedores</h3>
            <div className="card-export-buttons">
              
              <button 
                className="btn-export-small btn-excel"
                onClick={() => handleExportExcel('Ventas por Vendedor', ventasPorVendedor)}
              >
                📊
              </button>
            </div>
          </div>
          <div className="ranking-list">
            {ventasPorVendedor.map((vendedor, index) => (
              <div key={vendedor.vendedor_id} className="ranking-item">
                <div className="ranking-position">{index + 1}</div>
                <div className="ranking-info">
                  <strong>{vendedor.nombre}</strong>
                  <span>{vendedor.totalVentas} ventas realizadas</span>
                </div>
                <div className="ranking-amount">
                  {formatPrice(vendedor.montoTotal)}
                </div>
              </div>
            ))}
            {ventasPorVendedor.length === 0 && (
              <div className="empty-report">No hay datos</div>
            )}
          </div>
        </div>
      </div>

      {/* Ventas por Método de Pago */}
      <div className="report-card-full">
        <div className="report-card-header">
          <h3>💳 Ventas por Método de Pago</h3>
          <div className="card-export-buttons">
            
            <button 
              className="btn-export-small btn-excel"
              onClick={() => handleExportExcel('Ventas por Método de Pago', ventasPorMetodo)}
            >
              📊 Excel
            </button>
          </div>
        </div>
        <div className="metodos-grid">
          {ventasPorMetodo.map((metodo) => {
            const totalVentas = ventasPorMetodo.reduce((sum, m) => sum + m.cantidad, 0);
            const porcentaje = calcularPorcentaje(metodo.cantidad, totalVentas);
            
            return (
              <div key={metodo.metodo} className="metodo-card">
                <div className="metodo-icon">{getMetodoIcon(metodo.metodo)}</div>
                <div className="metodo-info">
                  <h4>{metodo.metodo}</h4>
                  <div className="metodo-stats">
                    <span>{metodo.cantidad} ventas</span>
                    <span>{formatPrice(metodo.monto)}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${porcentaje}%` }}
                    ></div>
                  </div>
                  <span className="porcentaje">{porcentaje}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Reportes;