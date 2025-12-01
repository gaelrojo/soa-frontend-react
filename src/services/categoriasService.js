import api from './api';
import API_CONFIG from '../config/api-config';

const categoriasService = {
  // Listar todas las categorías
  getAll: async () => {
    try {
      const response = await api.get(`${API_CONFIG.CSHARP_URL}/api/Categorias`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al obtener categorías',
      };
    }
  },

  // Obtener categoría por ID
  getById: async (id) => {
    try {
      const response = await api.get(`${API_CONFIG.CSHARP_URL}/api/Categorias/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al obtener categoría',
      };
    }
  },

  // Crear categoría
  create: async (categoria) => {
    try {
      const response = await api.post(`${API_CONFIG.CSHARP_URL}/api/Categorias`, categoria);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al crear categoría',
      };
    }
  },

  // Actualizar categoría
  update: async (id, categoria) => {
    try {
      const response = await api.put(`${API_CONFIG.CSHARP_URL}/api/Categorias/${id}`, categoria);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al actualizar categoría',
      };
    }
  },

  // Eliminar categoría
  delete: async (id) => {
    try {
      const response = await api.delete(`${API_CONFIG.CSHARP_URL}/api/Categorias/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al eliminar categoría',
      };
    }
  },
};

export default categoriasService;