import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    open: true,
    cors: true,
    proxy: {
      '/api/Productos': {
        target: 'http://3.128.91.244/productapi',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
      },
      '/api/Categorias': {
        target: 'http://3.128.91.244/productapi',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
      },
      '/api/MovimientosStock': {
        target: 'http://3.128.91.244/productapi',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
      }
    }
  }
})