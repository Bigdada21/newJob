import { create } from 'zustand'
import { createJSONStorage, persist, type PersistStorage } from 'zustand/middleware'

export type Theme = 'light' | 'dark'

/**
 * 首屏内联脚本读取的扁平 key。
 * 不直接解析 'theme-store'（zustand persist 的内部结构 {state,version}），
 * 避免升级 zustand 或调整 store 结构时首屏主题静默失效、出现闪白。
 */
export const THEME_STORAGE_KEY = 'newjob-theme'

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

const jsonStorage = createJSONStorage<ThemeState>(() => localStorage)!

/** 在 persist 写入的同时，把主题同步成一个简单字符串，供首屏脚本读取。 */
const themeStorage: PersistStorage<ThemeState> = {
  getItem: (name) => jsonStorage.getItem(name),
  setItem: (name, value) => {
    jsonStorage.setItem(name, value)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value.state.theme === 'dark' ? 'dark' : 'light')
    } catch {
      // 隐私模式或存储配额不足时静默失败
    }
  },
  removeItem: (name) => {
    jsonStorage.removeItem(name)
    try {
      localStorage.removeItem(THEME_STORAGE_KEY)
    } catch {
      // 同上
    }
  },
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
      storage: themeStorage,
    },
  ),
)
