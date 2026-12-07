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
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
