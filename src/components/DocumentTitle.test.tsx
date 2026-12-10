import { act, render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import DocumentTitle from './DocumentTitle'

/** DocumentTitle 依赖 useMatches，必须用 data router 渲染 */
function renderRoutes(routes: { path: string; title?: string }[], initialPath: string) {
  const router = createMemoryRouter(
    routes.map((route) => ({
      path: route.path,
      element: <DocumentTitle />,
      handle: route.title ? { title: route.title } : undefined,
    })),
    { initialEntries: [initialPath] },
  )
  render(<RouterProvider router={router} />)
  return router
}

describe('DocumentTitle', () => {
  it('读取路由 handle 中的标题', () => {
    renderRoutes([{ path: '*', title: '发现' }], '/discover')
    expect(document.title).toBe('发现 · newJob')
  })

  it('路由未配置 handle 时回退为应用名', () => {
    renderRoutes([{ path: '*' }], '/unknown')
    expect(document.title).toBe('newJob')
  })

  it('路由变化后按新路由的 handle 更新标题', async () => {
    const router = renderRoutes(
      [
        { path: '/', title: '首页' },
        { path: '/mine', title: '我的' },
      ],
      '/',
    )
    expect(document.title).toBe('首页 · newJob')
    await act(async () => {
      await router.navigate('/mine')
    })
    expect(document.title).toBe('我的 · newJob')
  })
})
