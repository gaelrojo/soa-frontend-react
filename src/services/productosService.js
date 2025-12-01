import api from './api';
import API_CONFIG from '../config/api-config';

const productosService = {
  // Listar todos los productos
  getAll: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (filters.categoriaId) params.append('categoriaId', filters.categoriaId);
      if (filters.search) params.append('search', filters.search);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      
      const queryString = params.toString();
      const url = queryString ? `/api/Productos?${queryString}` : '/api/Productos';
      
      // ✅ URL ABSOLUTA - Petición directa a la API de C#
      const response = await api.get(API_CONFIG.CSHARP_URL + url);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener productos:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener productos',
      };
    }
  },

  // Obtener producto por ID
  getById: async (id) => {
    try {
      const response = await api.get(`${API_CONFIG.CSHARP_URL}/api/Productos/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener producto:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener producto',
      };
    }
  },

  // Crear nuevo producto
  create: async (producto) => {
    try {
      const response = await api.post(`${API_CONFIG.CSHARP_URL}/api/Productos`, producto);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al crear producto:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al crear producto',
      };
    }
  },

  // Actualizar producto
  update: async (id, producto) => {
    try {
      const response = await api.put(`${API_CONFIG.CSHARP_URL}/api/Productos/${id}`, producto);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al actualizar producto',
      };
    }
  },

  // Eliminar producto
  delete: async (id) => {
    try {
      const response = await api.delete(`${API_CONFIG.CSHARP_URL}/api/Productos/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al eliminar producto',
      };
    }
  },

  // Obtener productos por categoría
  getByCategoria: async (categoriaId) => {
    try {
      const response = await api.get(`${API_CONFIG.CSHARP_URL}/api/Productos/categoria/${categoriaId}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener productos por categoría:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener productos',
      };
    }
  },

  // Validar stock de productos
  validateStock: async (productos) => {
    try {
      const response = await api.post(`${API_CONFIG.CSHARP_URL}/api/Productos/validate-stock`, productos);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al validar stock:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al validar stock',
      };
    }
  },

  // Decrementar stock
  decreaseStock: async (productos) => {
    try {
      const response = await api.put(`${API_CONFIG.CSHARP_URL}/api/Productos/decrease-stock`, productos);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al decrementar stock:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al decrementar stock',
      };
    }
  },
};

export default productosService;