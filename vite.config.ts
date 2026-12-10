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
  // 部署到子路径（如 GitHub Pages 的 /newJob/）时设置 BASE_PATH=/newJob/
  const basePath = env.BASE_PATH || '/'

  return {
    base: basePath,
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
            // Windows 下模块 id 用反斜杠，先归一化，保证各平台产物结构一致
            const moduleId = id.replace(/\\/g, '/')
            if (!moduleId.includes('node_modules')) return
            if (moduleId.includes('antd-mobile')) return 'antd-mobile'
            if (moduleId.includes('react-router') || moduleId.includes('@remix-run')) {
              return 'router'
            }
            if (
              moduleId.includes('react-dom') ||
              moduleId.includes('/react/') ||
              moduleId.includes('scheduler')
            ) {
              return 'react-vendor'
            }
            if (moduleId.includes('axios')) return 'axios'
            return 'vendor'
          },
        },
      },
    },
  }
})
