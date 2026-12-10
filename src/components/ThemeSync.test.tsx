import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { THEME_COLOR, useThemeStore } from '@/store/theme'
import ThemeSync from './ThemeSync'

describe('ThemeSync', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    delete document.documentElement.dataset.prefersColorScheme
    let meta = document.querySelector('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'theme-color')
      document.head.appendChild(meta)
    }
    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) {
      const statusMeta = document.createElement('meta')
      statusMeta.setAttribute('name', 'apple-mobile-web-app-status-bar-style')
      document.head.appendChild(statusMeta)
    }
  })

  afterEach(() => {
    document.documentElement.removeAttribute('data-theme')
    delete document.documentElement.dataset.prefersColorScheme
  })

  it('亮色主题：设置 data-theme 并移除官方暗色属性', () => {
    useThemeStore.setState({ theme: 'light' })
    render(<ThemeSync />)
    const root = document.documentElement
    expect(root.dataset.theme).toBe('light')
    expect(root.dataset.prefersColorScheme).toBeUndefined()
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      THEME_COLOR.light,
    )
  })

  it('暗色主题：同时触发 antd-mobile 官方暗色变量', () => {
    useThemeStore.setState({ theme: 'dark' })
    render(<ThemeSync />)
    const root = document.documentElement
    expect(root.dataset.theme).toBe('dark')
    expect(root.dataset.prefersColorScheme).toBe('dark')
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      THEME_COLOR.dark,
    )
    expect(
      document
        .querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
        ?.getAttribute('content'),
    ).toBe('black')
  })

  it('主题切换时同步更新 DOM', () => {
    render(<ThemeSync />)
    act(() => useThemeStore.setState({ theme: 'dark' }))
    expect(document.documentElement.dataset.prefersColorScheme).toBe('dark')
    act(() => useThemeStore.setState({ theme: 'light' }))
    expect(document.documentElement.dataset.prefersColorScheme).toBeUndefined()
  })
})
