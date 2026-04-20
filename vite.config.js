import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // If 5173 is taken, try the next available port
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
        // Log proxy errors so you can see them
        configure: (proxy) => {
          proxy.on('error', (err) => {
            console.error('[Vite Proxy Error] Cannot reach backend:', err.message)
            console.error('  → Make sure backend is running: cd backend && npm run dev')
          })
          proxy.on('proxyReq', (_, req) => {
            console.log('[Proxy]', req.method, req.url)
          })
        },
      },
      '/uploads': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
