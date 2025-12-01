import api from './api';
import API_CONFIG from '../config/api-config';

const rolesService = {
  // Obtener todos los roles
  getAll: async () => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/roles`);
      // La API devuelve { roles: [...], total: 4, ... }
      // Extraemos solo el array de roles
      const rolesArray = response.data.roles || response.data;
      return { success: true, data: rolesArray };
    } catch (error) {
      console.error('Error al obtener roles:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener roles',
      };
    }
  },

  // Obtener rol por ID
  getById: async (id) => {
    try {
      console.log('rolesService.getById - ID:', id);
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/roles/${id}`);
      console.log('rolesService.getById - Response:', response.data);
      
      // Extraer el rol si viene en un objeto wrapper
      const rolData = response.data.rol || response.data;
      console.log('rolesService.getById - Rol extraído:', rolData);
      
      return { success: true, data: rolData };
    } catch (error) {
      console.error('rolesService.getById - Error:', error);
      console.error('rolesService.getById - Error response:', error.response?.data);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener rol',
      };
    }
  },

  // Crear rol
  create: async (rol) => {
    try {
      const response = await api.post(`${API_CONFIG.NESTJS_URL}/roles`, rol);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al crear rol:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al crear rol',
      };
    }
  },

  // Actualizar rol
  update: async (id, rol) => {
    try {
      const response = await api.put(`${API_CONFIG.NESTJS_URL}/roles/${id}`, rol);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al actualizar rol:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al actualizar rol',
      };
    }
  },

  // Eliminar rol
  delete: async (id) => {
    try {
      const response = await api.delete(`${API_CONFIG.NESTJS_URL}/roles/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al eliminar rol:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al eliminar rol',
      };
    }
  },
};

export default rolesService;