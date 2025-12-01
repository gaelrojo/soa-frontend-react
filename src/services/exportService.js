import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const exportService = {
  // Exportar a PDF
  exportarPDF: (data, tipo) => {
    const doc = new jsPDF();
    const fecha = new Date().toLocaleDateString('es-MX');
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text('Sistema de Gestión de Ventas', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`Reporte: ${tipo}`, 105, 30, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Fecha de generación: ${fecha}`, 105, 37, { align: 'center' });
    
    let startY = 45;

    switch (tipo) {
      case 'Resumen General':
        exportService._exportarResumenPDF(doc, data, startY);
        break;
      case 'Productos Más Vendidos':
        exportService._exportarProductosPDF(doc, data, startY);
        break;
      case 'Ventas por Vendedor':
        exportService._exportarVendedoresPDF(doc, data, startY);
        break;
      case 'Ventas por Método de Pago':
        exportService._exportarMetodosPagoPDF(doc, data, startY);
        break;
      case 'Ventas Últimos 7 Días':
        exportService._exportarUltimos7DiasPDF(doc, data, startY);
        break;
      default:
        break;
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${pageCount}`,
        105,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    doc.save(`reporte_${tipo.toLowerCase().replace(/ /g, '_')}_${Date.now()}.pdf`);
  },

  _exportarResumenPDF: (doc, data, startY) => {
    const tableData = [
      ['Total Ventas', data.totalVentas.toString()],
      ['Ventas Completadas', data.ventasCompletadas.toString()],
      ['Ventas Canceladas', data.ventasCanceladas.toString()],
      ['Ventas Hoy', data.ventasHoy.toString()],
      ['Monto Total', exportService._formatPrice(data.montoTotal)],
      ['Monto Hoy', exportService._formatPrice(data.montoHoy)],
      ['Promedio por Venta', exportService._formatPrice(data.promedioVenta)],
      ['Total Productos', data.totalProductos.toString()],
      ['Productos Stock Bajo', data.productosStockBajo.toString()],
      ['Productos Agotados', data.productosAgotados.toString()],
    ];

    doc.autoTable({
      startY,
      head: [['Métrica', 'Valor']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
  },

  _exportarProductosPDF: (doc, data, startY) => {
    const tableData = data.map((p, index) => [
      (index + 1).toString(),
      p.nombre,
      p.cantidadVendida.toString(),
      exportService._formatPrice(p.totalGenerado),
    ]);

    doc.autoTable({
      startY,
      head: [['#', 'Producto', 'Cantidad Vendida', 'Total Generado']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
  },

  _exportarVendedoresPDF: (doc, data, startY) => {
    const tableData = data.map((v, index) => [
      (index + 1).toString(),
      v.nombre,
      v.totalVentas.toString(),
      exportService._formatPrice(v.montoTotal),
    ]);

    doc.autoTable({
      startY,
      head: [['#', 'Vendedor', 'Total Ventas', 'Monto Total']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
  },

  _exportarMetodosPagoPDF: (doc, data, startY) => {
    const totalVentas = data.reduce((sum, m) => sum + m.cantidad, 0);
    const tableData = data.map((m) => {
      const porcentaje = totalVentas > 0 ? ((m.cantidad / totalVentas) * 100).toFixed(1) : 0;
      return [
        m.metodo,
        m.cantidad.toString(),
        exportService._formatPrice(m.monto),
        `${porcentaje}%`,
      ];
    });

    doc.autoTable({
      startY,
      head: [['Método', 'Cantidad', 'Monto', '%']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
  },

  _exportarUltimos7DiasPDF: (doc, data, startY) => {
    const tableData = data.map((d) => [
      d.fecha,
      d.cantidad.toString(),
      exportService._formatPrice(d.monto),
    ]);

    doc.autoTable({
      startY,
      head: [['Día', 'Cantidad Ventas', 'Monto']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });
  },

  // Exportar a Excel
  exportarExcel: (data, tipo) => {
    let worksheet;
    let workbook;

    switch (tipo) {
      case 'Resumen General':
        worksheet = exportService._crearResumenExcel(data);
        break;
      case 'Productos Más Vendidos':
        worksheet = exportService._crearProductosExcel(data);
        break;
      case 'Ventas por Vendedor':
        worksheet = exportService._crearVendedoresExcel(data);
        break;
      case 'Ventas por Método de Pago':
        worksheet = exportService._crearMetodosPagoExcel(data);
        break;
      case 'Ventas Últimos 7 Días':
        worksheet = exportService._crearUltimos7DiasExcel(data);
        break;
      default:
        return;
    }

    workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, tipo.substring(0, 30));

    XLSX.writeFile(
      workbook,
      `reporte_${tipo.toLowerCase().replace(/ /g, '_')}_${Date.now()}.xlsx`
    );
  },

  _crearResumenExcel: (data) => {
    const excelData = [
      ['REPORTE - RESUMEN GENERAL'],
      ['Fecha de generación:', new Date().toLocaleDateString('es-MX')],
      [],
      ['Métrica', 'Valor'],
      ['Total Ventas', data.totalVentas],
      ['Ventas Completadas', data.ventasCompletadas],
      ['Ventas Canceladas', data.ventasCanceladas],
      ['Ventas Hoy', data.ventasHoy],
      ['Monto Total', data.montoTotal],
      ['Monto Hoy', data.montoHoy],
      ['Promedio por Venta', data.promedioVenta],
      ['Total Productos', data.totalProductos],
      ['Productos Stock Bajo', data.productosStockBajo],
      ['Productos Agotados', data.productosAgotados],
    ];

    return XLSX.utils.aoa_to_sheet(excelData);
  },

  _crearProductosExcel: (data) => {
    const excelData = [
      ['REPORTE - PRODUCTOS MÁS VENDIDOS'],
      ['Fecha de generación:', new Date().toLocaleDateString('es-MX')],
      [],
      ['#', 'Producto', 'Cantidad Vendida', 'Total Generado'],
      ...data.map((p, index) => [
        index + 1,
        p.nombre,
        p.cantidadVendida,
        p.totalGenerado,
      ]),
    ];

    return XLSX.utils.aoa_to_sheet(excelData);
  },

  _crearVendedoresExcel: (data) => {
    const excelData = [
      ['REPORTE - VENTAS POR VENDEDOR'],
      ['Fecha de generación:', new Date().toLocaleDateString('es-MX')],
      [],
      ['#', 'Vendedor', 'Total Ventas', 'Monto Total'],
      ...data.map((v, index) => [
        index + 1,
        v.nombre,
        v.totalVentas,
        v.montoTotal,
      ]),
    ];

    return XLSX.utils.aoa_to_sheet(excelData);
  },

  _crearMetodosPagoExcel: (data) => {
    const totalVentas = data.reduce((sum, m) => sum + m.cantidad, 0);
    const excelData = [
      ['REPORTE - VENTAS POR MÉTODO DE PAGO'],
      ['Fecha de generación:', new Date().toLocaleDateString('es-MX')],
      [],
      ['Método', 'Cantidad', 'Monto', 'Porcentaje'],
      ...data.map((m) => {
        const porcentaje = totalVentas > 0 ? ((m.cantidad / totalVentas) * 100).toFixed(1) : 0;
        return [m.metodo, m.cantidad, m.monto, `${porcentaje}%`];
      }),
    ];

    return XLSX.utils.aoa_to_sheet(excelData);
  },

  _crearUltimos7DiasExcel: (data) => {
    const excelData = [
      ['REPORTE - VENTAS ÚLTIMOS 7 DÍAS'],
      ['Fecha de generación:', new Date().toLocaleDateString('es-MX')],
      [],
      ['Día', 'Cantidad Ventas', 'Monto'],
      ...data.map((d) => [d.fecha, d.cantidad, d.monto]),
    ];

    return XLSX.utils.aoa_to_sheet(excelData);
  },

  _formatPrice: (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(price);
  },
};

export default exportService;