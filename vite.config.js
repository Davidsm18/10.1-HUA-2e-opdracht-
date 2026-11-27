import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { zoekHuaBeeld } from './api/_hua-beeld-core.js'

// Kleine dev-middleware zodat /api/hua-beeld ook werkt met `npm run dev`
// (op Vercel draait hetzelfde bestand als serverless functie in /api).
function huaBeeldDevApi() {
  return {
    name: 'hua-beeld-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/hua-beeld', async (req, res) => {
        const url = new URL(req.url, 'http://localhost')
        const resultaat = await zoekHuaBeeld(url.searchParams.get('link') || '')
        res.statusCode = resultaat.status
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify(resultaat.body))
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), huaBeeldDevApi()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        // Grote bibliotheken apart, zodat de browser ze los kan bewaren (cache).
        manualChunks: {
          vue: ['vue', 'vue-router', 'pinia'],
          leaflet: ['leaflet'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
})
