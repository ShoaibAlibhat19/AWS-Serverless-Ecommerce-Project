import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({

  devtools: {
    apply: 'serve',
  },

  plugins: [
    react(),
    tailwindcss(),
  ],

  // Backend API Proxy
  server: {
    proxy: {
      '/api': {
        target: 'https://blackstore.127854692984.realhandsonlabs.net',
        changeOrigin: true,
        secure: true,
      },
    },
  },

})