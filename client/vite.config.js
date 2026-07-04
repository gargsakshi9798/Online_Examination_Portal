import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Return index.html for any unknown path so React Router handles routing.
    // Without this, refreshing /admin/dashboard returns 404 from the dev server.
    historyApiFallback: true,
  },
})
