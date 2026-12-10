const TOKEN_KEY = 'token'

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : fallback
    } catch {
      return fallback
    }
  },

  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 隐私模式或存储空间不足时静默失败，不影响主流程
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch {
      // 同上
    }
  },

  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },

  setToken(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // 同上
    }
  },

  removeToken(): void {
    // 不用 this.remove，避免方法被解构调用时丢失 this
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // 同上
    }
  },
}
