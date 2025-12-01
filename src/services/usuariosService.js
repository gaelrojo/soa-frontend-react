import api from './api';
import API_CONFIG from '../config/api-config';

const usuariosService = {
  // Obtener perfil del usuario actual
  getProfile: async () => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/user/profile`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener perfil',
      };
    }
  },

  // Listar todos los usuarios (solo admin)
  getAll: async () => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/users`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener usuarios',
      };
    }
  },

  // Obtener usuario por ID
  getById: async (id) => {
    try {
      const response = await api.get(`${API_CONFIG.NESTJS_URL}/users/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al obtener usuario',
      };
    }
  },

  // Crear usuario
  create: async (usuario) => {
    try {
      const response = await api.post(`${API_CONFIG.NESTJS_URL}/auth/register`, usuario);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al crear usuario:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al crear usuario',
      };
    }
  },

  // Actualizar usuario
  update: async (id, usuario) => {
    try {
      const response = await api.put(`${API_CONFIG.NESTJS_URL}/users/${id}`, usuario);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al actualizar usuario',
      };
    }
  },

  // Eliminar usuario
  delete: async (id) => {
    try {
      const response = await api.delete(`${API_CONFIG.NESTJS_URL}/users/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Error al eliminar usuario',
      };
    }
  },
};

export default usuariosService;