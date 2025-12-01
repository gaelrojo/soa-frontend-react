import api from './api';

const authService = {
  // Login de usuario
  login: async (username, password) => {
    try {
      const response = await api.post('/auth/login', {
        username,
        password,
      });
      
      const { access_token, user } = response.data;
      
      // Guardar token y datos del usuario en localStorage
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error al iniciar sesión',
      };
    }
  },

  // Logout de usuario
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Obtener usuario actual desde localStorage
  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      return null;
    }
  },

  // Verificar si el usuario está autenticado
  isAuthenticated: () => {
    const token = localStorage.getItem('access_token');
    const user = authService.getCurrentUser();
    return !!(token && user);
  },

  // Verificar si el usuario tiene un rol específico
  hasRole: (requiredRole) => {
    const user = authService.getCurrentUser();
    return user && user.rol === requiredRole;
  },

  // Verificar si el usuario tiene alguno de los roles especificados
  hasAnyRole: (roles) => {
    const user = authService.getCurrentUser();
    return user && roles.includes(user.rol);
  },

  // Obtener el token actual
  getToken: () => {
    return localStorage.getItem('access_token');
  },
};

export default authService;