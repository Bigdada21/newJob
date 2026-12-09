import { useEffect } from 'react'
import { useThemeStore } from '@/store/theme'

export default function ThemeSync() {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#111827' : '#ffffff')
  }, [theme])

  return null
}
