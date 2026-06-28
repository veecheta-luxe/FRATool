import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          docx: ['docx'],
          pdf: ['jspdf', 'jspdf-autotable']
        }
      }
    }
  }
})
