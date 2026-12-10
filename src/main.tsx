import React from 'react'
import ReactDOM from 'react-dom/client'
import zhCN from 'antd-mobile/es/locales/zh-CN'
import { ConfigProvider, setDefaultConfig } from '@/ui'
import { setUnauthorizedHandler } from '@/api/request'
import { router } from './router'
import App from './App'
import './styles/global.css'

// Toast.show 等命令式 API 不在 React 树内，拿不到 ConfigProvider 上下文，
// 用官方 setDefaultConfig 全局注册中文语言包，保证两处一致。
setDefaultConfig({ locale: zhCN })

// 请求层负责清 token；这里负责跳回入口。接入登录页后改为 router.navigate('/login')。
setUnauthorizedHandler(() => {
  void router.navigate('/', { replace: true })
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN}>
      <App />
    </ConfigProvider>
  </React.StrictMode>,
)
