import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const token = env.BRAWL_STARS_TOKEN || ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/bs-api': {
          target: 'https://api.brawlstars.com/v1',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/bs-api/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (token) {
                proxyReq.setHeader('Authorization', `Bearer ${token.trim()}`)
              }
              proxyReq.setHeader('Accept', 'application/json')
            })
          },
        },
      },
    },
  }
})
