import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import ErrorBoundary from './components/ErrorBoundary'
import PageSkeleton from './components/PageSkeleton'
import ThemeSync from './components/ThemeSync'

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeSync />
      <Suspense fallback={<PageSkeleton />}>
        <RouterProvider router={router} />
      </Suspense>
    </ErrorBoundary>
  )
}
