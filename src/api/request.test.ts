import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  showToast: vi.fn(),
  requestUse: vi.fn(),
  responseUse: vi.fn(),
  create: vi.fn(),
  isAxiosError: vi.fn((v: unknown) => (v as { isAxiosError?: boolean })?.isAxiosError === true),
}))

vi.mock('antd-mobile', () => ({ Toast: { show: mocks.showToast } }))

vi.mock('axios', () => {
  const instance = {
    interceptors: { request: { use: mocks.requestUse }, response: { use: mocks.responseUse } },
    get: vi.fn(),
    post: vi.fn(),
  }
  mocks.create.mockReturnValue(instance)
  return {
    default: { create: mocks.create, isAxiosError: mocks.isAxiosError },
    AxiosError: class {},
  }
})

import { storage } from '@/utils/storage'
import { setUnauthorizedHandler } from './request'

type Fulfilled = (value: unknown) => unknown
type Rejected = (error: unknown) => Promise<unknown>

let requestFulfilled: Fulfilled
let responseRejected: Rejected

describe('request 拦截器', () => {
  beforeAll(() => {
    requestFulfilled = mocks.requestUse.mock.calls[0][0] as Fulfilled
    responseRejected = mocks.responseUse.mock.calls[0][1] as Rejected
  })

  beforeEach(() => {
    localStorage.clear()
    mocks.showToast.mockClear()
  })

  it('请求拦截器注入 token', () => {
    storage.setToken('token-abc')
    const config = { headers: {} as Record<string, string> }
    expect(requestFulfilled(config)).toBe(config)
    expect(config.headers.Authorization).toBe('Bearer token-abc')
  })

  it('401 时清除 token、提示并触发回调', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    storage.setToken('token-123')

    const error = { isAxiosError: true, response: { status: 401 } }
    await expect(responseRejected(error)).rejects.toBe(error)

    expect(storage.getToken()).toBeNull()
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '登录已过期，请重新登录' })
    expect(handler).toHaveBeenCalledOnce()
  })

  it('优先显示后端 message 字段', async () => {
    const error = {
      isAxiosError: true,
      response: { status: 400, data: { message: '手机号格式错误' } },
    }
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '手机号格式错误' })
  })

  it('兼容后端 msg 字段', async () => {
    const error = { isAxiosError: true, response: { status: 400, data: { msg: '参数错误' } } }
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '参数错误' })
  })

  it('无后端文案时按状态码映射中文提示', async () => {
    const error = { isAxiosError: true, response: { status: 404 } }
    await expect(responseRejected(error)).rejects.toBe(error)
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '请求的资源不存在' })
  })

  it('相同错误 2 秒内只提示一次', async () => {
    const error = { isAxiosError: true, response: { status: 502 } }
    await responseRejected(error).catch(() => {})
    await responseRejected(error).catch(() => {})
    expect(mocks.showToast).toHaveBeenCalledTimes(1)
  })

  it('setUnauthorizedHandler 可替换回调', async () => {
    const first = vi.fn()
    const second = vi.fn()
    setUnauthorizedHandler(first)
    setUnauthorizedHandler(second)
    const error = { isAxiosError: true, response: { status: 401 } }
    await responseRejected(error).catch(() => {})
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()
  })
})
