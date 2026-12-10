import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// jsdom 未实现 scrollTo，统一 stub 避免布局测试产生 "Not implemented" 噪音。
// 单个测试仍可用 vi.spyOn(window, 'scrollTo') 覆盖。
Object.defineProperty(window, 'scrollTo', {
  value: vi.fn(),
  writable: true,
  configurable: true,
})
