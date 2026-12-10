import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import TabBarLayout from '@/layouts/TabBarLayout'

const Home = lazy(() => import('@/pages/home'))
const Discover = lazy(() => import('@/pages/discover'))
const Mine = lazy(() => import('@/pages/mine'))

/** handle.title 由 DocumentTitle 通过 useMatches 读取，标题与路由在同一处定义 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <TabBarLayout />,
    children: [
      { index: true, element: <Home />, handle: { title: '首页' } },
      { path: 'discover', element: <Discover />, handle: { title: '发现' } },
      { path: 'mine', element: <Mine />, handle: { title: '我的' } },
      // 兜底路由同样放在布局内，保证 DocumentTitle / ScrollToTop 对未知路径也生效
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
