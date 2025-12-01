import ventasService from './ventasService';
import productosService from './productosService';

const reportesService = {
  // Obtener resumen general
  getResumenGeneral: async () => {
    try {
      const [ventasResult, productosResult, totalResult] = await Promise.all([
        ventasService.getAll(),
        productosService.getAll(),
        ventasService.getTotal(),
      ]);

      const ventas = ventasResult.success ? ventasResult.data : [];
      const productos = productosResult.success ? productosResult.data : [];
      const total = totalResult.success ? totalResult.data.total : 0;

      // Calcular estadísticas
      const ventasCompletadas = ventas.filter(v => v.estado === 'completada');
      const ventasCanceladas = ventas.filter(v => v.estado === 'cancelada');
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      const ventasHoy = ventas.filter(v => {
        const fechaVenta = new Date(v.fechaVenta || v.createdAt);
        fechaVenta.setHours(0, 0, 0, 0);
        return fechaVenta.getTime() === hoy.getTime();
      });

      const montoHoy = ventasHoy
        .filter(v => v.estado === 'completada')
        .reduce((sum, v) => sum + v.total, 0);

      return {
        success: true,
        data: {
          totalVentas: ventas.length,
          ventasCompletadas: ventasCompletadas.length,
          ventasCanceladas: ventasCanceladas.length,
          ventasHoy: ventasHoy.length,
          montoTotal: total,
          montoHoy,
          promedioVenta: ventasCompletadas.length > 0 
            ? total / ventasCompletadas.length 
            : 0,
          totalProductos: productos.length,
          productosActivos: productos.filter(p => p.activo).length,
          productosStockBajo: productos.filter(p => p.stock > 0 && p.stock <= 10).length,
          productosAgotados: productos.filter(p => p.stock === 0).length,
        },
      };
    } catch (error) {
      return { success: false, message: 'Error al obtener resumen' };
    }
  },

  // Ventas por período
  getVentasPorPeriodo: async (startDate, endDate) => {
    try {
      const result = await ventasService.getByDateRange(startDate, endDate);
      
      if (!result.success) {
        return result;
      }

      const ventas = result.data;
      const ventasCompletadas = ventas.filter(v => v.estado === 'completada');
      
      const totalMonto = ventasCompletadas.reduce((sum, v) => sum + v.total, 0);
      const promedio = ventasCompletadas.length > 0 ? totalMonto / ventasCompletadas.length : 0;

      return {
        success: true,
        data: {
          ventas,
          totalVentas: ventas.length,
          ventasCompletadas: ventasCompletadas.length,
          ventasCanceladas: ventas.filter(v => v.estado === 'cancelada').length,
          totalMonto,
          promedioVenta: promedio,
        },
      };
    } catch (error) {
      return { success: false, message: 'Error al obtener ventas por período' };
    }
  },

  // Productos más vendidos
  getProductosMasVendidos: async () => {
    try {
      const ventasResult = await ventasService.getAll();
      
      if (!ventasResult.success) {
        return ventasResult;
      }

      const ventas = ventasResult.data.filter(v => v.estado === 'completada');
      const productosVendidos = {};

      ventas.forEach(venta => {
        if (venta.items) {
          venta.items.forEach(item => {
            const id = item.producto_id;
            if (!productosVendidos[id]) {
              productosVendidos[id] = {
                producto_id: id,
                nombre: item.productoNombre,
                cantidadVendida: 0,
                totalGenerado: 0,
              };
            }
            productosVendidos[id].cantidadVendida += item.cantidad;
            productosVendidos[id].totalGenerado += item.cantidad * item.precio_unitario;
          });
        }
      });

      const ranking = Object.values(productosVendidos)
        .sort((a, b) => b.cantidadVendida - a.cantidadVendida)
        .slice(0, 10);

      return {
        success: true,
        data: ranking,
      };
    } catch (error) {
      return { success: false, message: 'Error al obtener productos más vendidos' };
    }
  },

  // Ventas por vendedor
  getVentasPorVendedor: async () => {
    try {
      const ventasResult = await ventasService.getAll();
      
      if (!ventasResult.success) {
        return ventasResult;
      }

      const ventas = ventasResult.data.filter(v => v.estado === 'completada');
      const vendedores = {};

      ventas.forEach(venta => {
        const vendedorId = venta.vendedor_id?._id || venta.vendedorEmail;
        const vendedorNombre = venta.vendedor_id?.nombreCompleto || venta.vendedorNombre;

        if (!vendedores[vendedorId]) {
          vendedores[vendedorId] = {
            vendedor_id: vendedorId,
            nombre: vendedorNombre,
            totalVentas: 0,
            montoTotal: 0,
          };
        }
        vendedores[vendedorId].totalVentas++;
        vendedores[vendedorId].montoTotal += venta.total;
      });

      const ranking = Object.values(vendedores)
        .sort((a, b) => b.montoTotal - a.montoTotal);

      return {
        success: true,
        data: ranking,
      };
    } catch (error) {
      return { success: false, message: 'Error al obtener ventas por vendedor' };
    }
  },

  // Ventas por método de pago
  getVentasPorMetodoPago: async () => {
    try {
      const ventasResult = await ventasService.getAll();
      
      if (!ventasResult.success) {
        return ventasResult;
      }

      const ventas = ventasResult.data.filter(v => v.estado === 'completada');
      const metodos = {};

      ventas.forEach(venta => {
        const metodo = venta.metodoPago || 'no especificado';
        if (!metodos[metodo]) {
          metodos[metodo] = {
            metodo,
            cantidad: 0,
            monto: 0,
          };
        }
        metodos[metodo].cantidad++;
        metodos[metodo].monto += venta.total;
      });

      return {
        success: true,
        data: Object.values(metodos),
      };
    } catch (error) {
      return { success: false, message: 'Error al obtener ventas por método de pago' };
    }
  },

  // Ventas de últimos 7 días
  getVentasUltimos7Dias: async () => {
    try {
      const ventasResult = await ventasService.getAll();
      
      if (!ventasResult.success) {
        return ventasResult;
      }

      const ventas = ventasResult.data.filter(v => v.estado === 'completada');
      const diasData = [];
      
      for (let i = 6; i >= 0; i--) {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() - i);
        fecha.setHours(0, 0, 0, 0);
        
        const ventasDia = ventas.filter(v => {
          const fechaVenta = new Date(v.fechaVenta || v.createdAt);
          fechaVenta.setHours(0, 0, 0, 0);
          return fechaVenta.getTime() === fecha.getTime();
        });

        const monto = ventasDia.reduce((sum, v) => sum + v.total, 0);

        diasData.push({
          fecha: fecha.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }),
          cantidad: ventasDia.length,
          monto,
        });
      }

      return {
        success: true,
        data: diasData,
      };
    } catch (error) {
      return { success: false, message: 'Error al obtener ventas de últimos 7 días' };
    }
  },
};

export default reportesService;