import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from './ErrorBoundary'

function Boom(): never {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('正常渲染子组件', () => {
    render(
      <ErrorBoundary>
        <div>正常内容</div>
      </ErrorBoundary>,
    )
    expect(screen.getByText('正常内容')).toBeInTheDocument()
  })

  it('子组件抛错时显示兜底界面', () => {
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    )
    expect(screen.getByText('页面出错了')).toBeInTheDocument()
    expect(screen.getByText('重新加载')).toBeInTheDocument()
    expect(console.error).toHaveBeenCalled()
  })

  it('兜底界面提供可点击的重新加载按钮', () => {
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('button', { name: '重新加载' })).toBeInTheDocument()
  })

  it('自定义 fallback 覆盖默认整页兜底并拿到 retry', () => {
    render(
      <ErrorBoundary fallback={(retry) => <button onClick={retry}>局部重试</button>}>
        <Boom />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('button', { name: '局部重试' })).toBeInTheDocument()
    expect(screen.queryByText('页面出错了')).not.toBeInTheDocument()
  })

  it('自定义 fallback 的 retry 可局部重渲染子树', () => {
    let shouldThrow = true
    function MaybeBoom() {
      if (shouldThrow) throw new Error('boom')
      return <div>恢复正常</div>
    }
    render(
      <ErrorBoundary fallback={(retry) => <button onClick={retry}>局部重试</button>}>
        <MaybeBoom />
      </ErrorBoundary>,
    )
    shouldThrow = false
    fireEvent.click(screen.getByRole('button', { name: '局部重试' }))
    expect(screen.getByText('恢复正常')).toBeInTheDocument()
  })
})
