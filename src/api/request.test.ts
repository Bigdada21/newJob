import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  showToast: vi.fn(),
  requestUse: vi.fn(),
  responseUse: vi.fn(),
  create: vi.fn(),
  get: vi.fn(),
  post: vi.fn(),
  isAxiosError: vi.fn((v: unknown) => (v as { isAxiosError?: boolean })?.isAxiosError === true),
}))

vi.mock('@/ui', () => ({ Toast: { show: mocks.showToast } }))

vi.mock('axios', () => {
  const instance = {
    interceptors: { request: { use: mocks.requestUse }, response: { use: mocks.responseUse } },
    get: mocks.get,
    post: mocks.post,
  }
  mocks.create.mockReturnValue(instance)
  return {
    default: { create: mocks.create, isAxiosError: mocks.isAxiosError },
    AxiosError: class {},
  }
})

import { storage } from '@/utils/storage'
import { get, post, setUnauthorizedHandler } from './request'

type Fulfilled = (value: unknown) => unknown
type Rejected = (error: unknown) => Promise<unknown>

let requestFulfilled: Fulfilled
let responseRejected: Rejected

function axiosError(overrides: Record<string, unknown> = {}) {
  return { isAxiosError: true, ...overrides }
}

describe('request 拦截器', () => {
  beforeAll(() => {
    requestFulfilled = mocks.requestUse.mock.calls[0]![0] as Fulfilled
    responseRejected = mocks.responseUse.mock.calls[0]![1] as Rejected
  })

  beforeEach(() => {
    localStorage.clear()
    mocks.showToast.mockClear()
    mocks.get.mockReset()
    mocks.post.mockReset()
    setUnauthorizedHandler(() => {})
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  })

  it('请求拦截器注入 token', () => {
    storage.setToken('token-abc')
    const config = { headers: {} as Record<string, string> }
    expect(requestFulfilled(config)).toBe(config)
    expect(config.headers.Authorization).toBe('Bearer token-abc')
  })

  it('无 token 时不注入 Authorization', () => {
    const config = { headers: {} as Record<string, string> }
    requestFulfilled(config)
    expect(config.headers.Authorization).toBeUndefined()
  })

  it('401 时清除 token、提示并触发回调', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    storage.setToken('token-123')

    const error = axiosError({ response: { status: 401 } })
    await expect(responseRejected(error)).rejects.toBe(error)

    expect(storage.getToken()).toBeNull()
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '登录已过期，请重新登录' })
    expect(handler).toHaveBeenCalledOnce()
  })

  it('401 未注册业务回调时也能清理 token 且不抛额外异常', async () => {
    storage.setToken('token-xyz')
    const error = axiosError({ response: { status: 401 } })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(storage.getToken()).toBeNull()
  })

  it('优先显示后端 message 字段', async () => {
    const error = axiosError({ response: { status: 400, data: { message: '手机号格式错误' } } })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '手机号格式错误' })
  })

  it('兼容后端 msg 字段', async () => {
    const error = axiosError({ response: { status: 400, data: { msg: '参数错误' } } })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '参数错误' })
  })

  it('无后端文案时按状态码映射中文提示', async () => {
    for (const [status, message] of [
      [403, '没有操作权限'],
      [404, '请求的资源不存在'],
      [500, '服务器开小差了'],
      [503, '服务暂时不可用'],
    ] as const) {
      mocks.showToast.mockClear()
      const error = axiosError({ response: { status } })
      await expect(responseRejected(error)).rejects.toBe(error)
      expect(mocks.showToast).toHaveBeenCalledWith({ content: message })
    }
  })

  it('未知状态码给出通用提示', async () => {
    const error = axiosError({ response: { status: 418 } })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '请求失败（418）' })
  })

  it('超时给出专门提示', async () => {
    const error = axiosError({ code: 'ECONNABORTED' })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '请求超时，请检查网络' })
  })

  it('离线给出网络未连接提示', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const error = axiosError({ code: 'ERR_NETWORK' })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '网络未连接' })
  })

  it('在线但无响应时给出通用网络异常提示', async () => {
    const error = axiosError({})
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '网络异常，请稍后重试' })
  })

  it('非 axios 错误也给出兜底提示', async () => {
    const error = new Error('boom')
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '请求失败，请稍后重试' })
  })

  it('skipErrorToast 的业务请求不弹统一提示', async () => {
    const error = axiosError({ response: { status: 500 }, config: { skipErrorToast: true } })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).not.toHaveBeenCalled()
  })

  it('401 即使关闭提示也会清 token 并触发回调', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    storage.setToken('token-401')
    const error = axiosError({ response: { status: 401 }, config: { skipErrorToast: true } })
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(storage.getToken()).toBeNull()
    expect(handler).toHaveBeenCalledOnce()
    expect(mocks.showToast).not.toHaveBeenCalled()
  })

  it('setUnauthorizedHandler 可替换回调', async () => {
    const first = vi.fn()
    const second = vi.fn()
    setUnauthorizedHandler(first)
    setUnauthorizedHandler(second)
    const error = axiosError({ response: { status: 401 } })
    await responseRejected(error).catch(() => {})
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()
  })

  it('相同错误 2 秒内只提示一次', async () => {
    const error = axiosError({ response: { status: 502 } })
    await responseRejected(error).catch(() => {})
    await responseRejected(error).catch(() => {})
    expect(mocks.showToast).toHaveBeenCalledTimes(1)
  })

  it('不同错误不会被去重', async () => {
    await responseRejected(axiosError({ response: { status: 400 } })).catch(() => {})
    await responseRejected(axiosError({ response: { status: 404 } })).catch(() => {})
    expect(mocks.showToast).toHaveBeenCalledTimes(2)
  })
})

describe('request get/post 封装', () => {
  beforeEach(() => {
    mocks.get.mockReset()
    mocks.post.mockReset()
  })

  it('get 透传 params 并返回 data', async () => {
    mocks.get.mockResolvedValue({ data: { id: 1 } })
    const result = await get<{ id: number }>('/user', { page: 1 })
    expect(mocks.get).toHaveBeenCalledWith('/user', { params: { page: 1 } })
    expect(result).toEqual({ id: 1 })
  })

  it('get 无参数时也正常', async () => {
    mocks.get.mockResolvedValue({ data: 'ok' })
    expect(await get<string>('/ping')).toBe('ok')
    expect(mocks.get).toHaveBeenCalledWith('/ping', { params: undefined })
  })

  it('post 透传 body 并返回 data', async () => {
    mocks.post.mockResolvedValue({ data: { success: true } })
    const result = await post<{ success: boolean }>('/login', { name: 'a' })
    expect(mocks.post).toHaveBeenCalledWith('/login', { name: 'a' })
    expect(result).toEqual({ success: true })
  })

  it('post 无 body 时也正常', async () => {
    mocks.post.mockResolvedValue({ data: null })
    expect(await post<null>('/logout')).toBeNull()
    expect(mocks.post).toHaveBeenCalledWith('/logout', undefined)
  })

  it('get 失败时向上抛出', async () => {
    mocks.get.mockRejectedValue(new Error('network'))
    await expect(get('/fail')).rejects.toThrow('network')
  })

  it('get 透传 signal 与 skipErrorToast', async () => {
    const controller = new AbortController()
    mocks.get.mockResolvedValue({ data: 'ok' })
    await get<string>('/demo', undefined, {
      signal: controller.signal,
      skipErrorToast: true,
    })
    expect(mocks.get).toHaveBeenCalledWith('/demo', {
      params: undefined,
      signal: controller.signal,
      skipErrorToast: true,
    })
  })

  it('post 把 options 作为第三个参数透传', async () => {
    const controller = new AbortController()
    mocks.post.mockResolvedValue({ data: null })
    await post<null>('/submit', { a: 1 }, { signal: controller.signal })
    expect(mocks.post).toHaveBeenCalledWith('/submit', { a: 1 }, { signal: controller.signal })
  })
})
