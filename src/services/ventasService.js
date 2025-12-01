import api from './api';
import API_CONFIG from '../config/api-config';

const ventasService = {
  // Listar todas las ventas
  getAll: async () => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/sales`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener ventas:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener ventas',
      };
    }
  },

  // Obtener venta por ID
  getById: async (id) => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/sales/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener venta:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener venta',
      };
    }
  },

  // Crear nueva venta
  create: async (venta) => {
    try {
      const response = await api.post(`${API_CONFIG.NESTJS_URL}/sales`, venta);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al crear venta:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al crear venta',
      };
    }
  },

  // Actualizar venta (cambiar estado, notas)
  update: async (id, data) => {
    try {
      const response = await api.patch(`${API_CONFIG.NESTJS_URL}/sales/${id}`, data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al actualizar venta:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al actualizar venta',
      };
    }
  },

  // Obtener mis ventas (del usuario autenticado)
  getMySales: async () => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/sales/my-sales`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener mis ventas:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener mis ventas',
      };
    }
  },

  // Obtener total de ventas
  getTotal: async () => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/sales/total`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener total:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener total',
      };
    }
  },

  // Consultar ventas por rango de fechas
  getByDateRange: async (startDate, endDate) => {
    try {
      const response = await api.get(
        `${API_CONFIG.NESTJS_URL}/sales/by-date-range?startDate=${startDate}&endDate=${endDate}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener ventas por fecha:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener ventas por fecha',
      };
    }
  },
};

export default ventasService;