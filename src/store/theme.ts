import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type Theme = 'light' | 'dark'

/** 与 index.html 首屏脚本、ThemeSync 共用的状态栏主题色 */
export const THEME_COLOR: Record<Theme, string> = {
  light: '#ffffff',
  dark: '#1a1a1a',
}

interface ThemeState {
  theme: Theme
  toggle: () => void
  setTheme: (theme: Theme) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      toggle: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'theme-store',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
