import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import TabBarLayout from '@/layouts/TabBarLayout'

const Home = lazy(() => import('@/pages/home'))
const Discover = lazy(() => import('@/pages/discover'))
const Mine = lazy(() => import('@/pages/mine'))

export const router = createBrowserRouter([
  {
    path: '/',
    element: <TabBarLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'discover', element: <Discover /> },
      { path: 'mine', element: <Mine /> },
      // 兜底路由同样放在布局内，保证 DocumentTitle / ScrollToTop 对未知路径也生效
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
