import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { describe, expect, it } from 'vitest'
import DocumentTitle from './DocumentTitle'

function NavigateTo({ to }: { to: string }) {
  const navigate = useNavigate()
  useEffect(() => {
    navigate(to)
  }, [navigate, to])
  return null
}

describe('DocumentTitle', () => {
  it('已知路径设置对应标题', () => {
    render(
      <MemoryRouter initialEntries={['/discover']}>
        <DocumentTitle />
      </MemoryRouter>,
    )
    expect(document.title).toBe('发现 · newJob')
  })

  it('未知路径回退为应用名', () => {
    render(
      <MemoryRouter initialEntries={['/unknown']}>
        <DocumentTitle />
      </MemoryRouter>,
    )
    expect(document.title).toBe('newJob')
  })

  it('路由变化后更新标题', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <DocumentTitle />
                <NavigateTo to="/mine" />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    )
    expect(document.title).toBe('我的 · newJob')
  })
})
