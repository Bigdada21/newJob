import { Suspense } from 'react'
import { SpinLoading } from 'antd-mobile'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import ErrorBoundary from './components/ErrorBoundary'

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="page-loading">
            <SpinLoading color="primary" />
          </div>
        }
      >
        <RouterProvider router={router} />
      </Suspense>
    </ErrorBoundary>
  )
}
