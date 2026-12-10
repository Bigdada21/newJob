import { useEffect } from 'react'
import { THEME_COLOR, useThemeStore } from '@/store/theme'

export default function ThemeSync() {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    // 触发 antd-mobile 官方暗色变量（theme-dark.css），覆盖全部组件而非仅少数几个
    if (theme === 'dark') {
      root.dataset.prefersColorScheme = 'dark'
    } else {
      delete root.dataset.prefersColorScheme
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLOR[theme] ?? THEME_COLOR.light)
    // iOS 状态栏文字在暗色下需要深色背景才可读
    document
      .querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
      ?.setAttribute('content', theme === 'dark' ? 'black' : 'default')
  }, [theme])

  return null
}
