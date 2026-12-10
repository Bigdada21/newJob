import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ScrollToTop from './ScrollToTop'

function NavigateTo({ to }: { to: string }) {
  const navigate = useNavigate()
  useEffect(() => {
    navigate(to)
  }, [navigate, to])
  return null
}

describe('ScrollToTop', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  it('挂载时回到顶部', () => {
    render(
      <MemoryRouter initialEntries={['/mine']}>
        <ScrollToTop />
      </MemoryRouter>,
    )
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('路径变化时再次回到顶部', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <ScrollToTop />
                <NavigateTo to="/discover" />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    )
    expect(window.scrollTo).toHaveBeenCalledTimes(2)
  })
})
