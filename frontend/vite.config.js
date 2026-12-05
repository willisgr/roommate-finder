
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
      '/profile': 'http://localhost:8080',
      '/users': 'http://localhost:8080',
      '/friendships': 'http://localhost:8080',
      '/messages': 'http://localhost:8080',
    },
  },
})


