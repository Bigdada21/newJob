import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig(({ mode }) => {
  // 开发环境把 /api 转发到真实后端，避免 Vite 把 SPA 回退的 index.html 当作接口响应返回。
  // 在 .env.development 里配置 API_PROXY_TARGET；未配置时不启用代理。
  // 用非 VITE_ 前缀，确保该值只在 Node 侧使用，不会被注入客户端产物。
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.API_PROXY_TARGET

  return {
    plugins: [
      react(),
      mode === 'analyze' &&
        visualizer({ filename: 'dist/bundle-report.html', open: false, gzipSize: true }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: true,
      port: 5173,
      proxy: proxyTarget
        ? {
            '/api': {
              target: proxyTarget,
              changeOrigin: true,
            },
          }
        : undefined,
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('antd-mobile')) return 'antd-mobile'
            if (id.includes('react-router') || id.includes('@remix-run')) return 'router'
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
              return 'react-vendor'
            }
            if (id.includes('axios')) return 'axios'
            return 'vendor'
          },
        },
      },
    },
  }
})
