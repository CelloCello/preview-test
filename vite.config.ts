import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Use relative base so app works under nested GitHub Pages paths
export default defineConfig({
  plugins: [react()],
  base: './'
})

