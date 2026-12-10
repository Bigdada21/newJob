import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PageSkeleton from './PageSkeleton'

describe('PageSkeleton', () => {
  it('渲染骨架屏并标记加载状态', () => {
    const { container } = render(<PageSkeleton />)
    expect(screen.getByLabelText('页面加载中')).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelectorAll('.skeleton')).toHaveLength(6)
    expect(container.querySelector('.skeleton-hero')).toBeInTheDocument()
  })
})
