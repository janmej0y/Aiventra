import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts') || id.includes('d3-')) return 'vendor_charts'
            if (id.includes('@mui') || id.includes('@emotion')) return 'vendor_mui'
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('react-router')) return 'vendor_react'
          }
        },
      },
    },
  },
})
