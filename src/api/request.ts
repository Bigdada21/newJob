import axios, { type AxiosError } from 'axios'
import { Toast } from '@/ui'
import { storage } from '@/utils/storage'

/** 让业务可以针对单个请求关闭统一错误提示（例如自行处理表单校验错误）。 */
declare module 'axios' {
  interface AxiosRequestConfig {
    skipErrorToast?: boolean
  }
}

const DEFAULT_BASE_URL = '/api'

const STATUS_MESSAGES: Record<number, string> = {
  400: '请求参数有误',
  403: '没有操作权限',
  404: '请求的资源不存在',
  500: '服务器开小差了',
  502: '网关异常，请稍后重试',
  503: '服务暂时不可用',
}

export interface RequestOptions {
  /** 组件卸载时可用于取消请求，避免无谓的网络与状态更新。 */
  signal?: AbortSignal
  /** 关闭拦截器统一弹出的错误 Toast，由调用方自行处理。 */
  skipErrorToast?: boolean
}

const request = axios.create({
  // 环境变量缺失时给出安全的同域兜底，避免相对路径被拼到当前路由下。
  baseURL: import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL,
  timeout: 15000,
})

/** 401 回调，由应用层注册（如跳转登录）；未注册时只清理 token 并提示 */
let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

/** 短时间内相同错误只提示一次，避免并发请求重复弹窗 */
let lastError = { message: '', at: 0 }

function showError(message: string): void {
  const now = Date.now()
  if (message === lastError.message && now - lastError.at < 2000) return
  lastError = { message, at: now }
  Toast.show({ content: message })
}

/** 从后端响应中提取错误信息，兼容常见字段命名 */
function resolveMessage(error: AxiosError<{ message?: string; msg?: string }>): string {
  const data = error.response?.data
  if (data?.message) return data.message
  if (data?.msg) return data.msg
  if (error.response) {
    return STATUS_MESSAGES[error.response.status] ?? `请求失败（${error.response.status}）`
  }
  if (error.code === 'ECONNABORTED') return '请求超时，请检查网络'
  if (!navigator.onLine) return '网络未连接'
  return '网络异常，请稍后重试'
}

/** 只在传入了有效 options 时追加 axios 配置，保持常规调用的 config 干净。 */
function toAxiosConfig(
  options?: RequestOptions,
): { signal?: AbortSignal; skipErrorToast?: boolean } | undefined {
  if (!options) return undefined
  const config: { signal?: AbortSignal; skipErrorToast?: boolean } = {}
  if (options.signal) config.signal = options.signal
  if (options.skipErrorToast) config.skipErrorToast = true
  return Object.keys(config).length > 0 ? config : undefined
}

request.interceptors.request.use((config) => {
  const token = storage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const skipToast = error.config?.skipErrorToast === true
      if (error.response?.status === 401) {
        storage.removeToken()
        if (!skipToast) showError('登录已过期，请重新登录')
        unauthorizedHandler?.()
        return Promise.reject(error)
      }
      if (!skipToast) showError(resolveMessage(error))
    } else {
      showError('请求失败，请稍后重试')
    }
    return Promise.reject(error)
  },
)

export async function get<T>(
  url: string,
  params?: Record<string, unknown>,
  options?: RequestOptions,
): Promise<T> {
  const extra = toAxiosConfig(options)
  const response = await request.get<T>(url, extra ? { params, ...extra } : { params })
  return response.data
}

export async function post<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
  const extra = toAxiosConfig(options)
  const response = extra
    ? await request.post<T>(url, data, extra)
    : await request.post<T>(url, data)
  return response.data
}

export default request
