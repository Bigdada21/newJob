import { beforeEach, describe, expect, it } from 'vitest'
import { useThemeStore } from './theme'

describe('useThemeStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useThemeStore.setState({ theme: 'light' })
  })

  it('默认亮色', () => {
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('toggle 在亮/暗之间切换', () => {
    useThemeStore.getState().toggle()
    expect(useThemeStore.getState().theme).toBe('dark')
    useThemeStore.getState().toggle()
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('setTheme 设置指定主题', () => {
    useThemeStore.getState().setTheme('dark')
    expect(useThemeStore.getState().theme).toBe('dark')
    useThemeStore.getState().setTheme('light')
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('主题变更被持久化到 localStorage', () => {
    useThemeStore.getState().setTheme('dark')
    const raw = localStorage.getItem('theme-store')
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!).state.theme).toBe('dark')
  })
})
