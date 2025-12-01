// src/config/api-config.js

// Configuración de URLs de las APIs
const API_CONFIG = {
  // API de NestJS (Usuarios, Roles, Auth, Ventas)
  NESTJS_URL: import.meta.env.VITE_API_URL || 'http://3.128.91.244',
  
  // API de C# (Productos, Categorías, Movimientos Stock)
  CSHARP_URL: import.meta.env.VITE_API_CSHARP_URL || 'http://3.128.91.244/productapi',
  
  // Timeout general
  TIMEOUT: parseInt(import.meta.env.VITE_API_TIMEOUT) || 10000,
};

export default API_CONFIG;