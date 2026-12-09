import axios, { AxiosError } from 'axios'
import { Toast } from 'antd-mobile'
import { storage } from '@/utils/storage'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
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
    const statusMessages: Record<number, string> = {
      400: '请求参数有误',
      403: '没有操作权限',
      404: '请求的资源不存在',
      500: '服务器开小差了',
      502: '网关异常，请稍后重试',
      503: '服务暂时不可用',
    }
    return statusMessages[error.response.status] ?? `请求失败（${error.response.status}）`
  }
  if (error.code === 'ECONNABORTED') return '请求超时，请检查网络'
  if (!navigator.onLine) return '网络未连接'
  return '网络异常，请稍后重试'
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
      if (error.response?.status === 401) {
        storage.removeToken()
        showError('登录已过期，请重新登录')
        unauthorizedHandler?.()
        return Promise.reject(error)
      }
      showError(resolveMessage(error))
    } else {
      showError('请求失败，请稍后重试')
    }
    return Promise.reject(error)
  },
)

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const response = await request.get<T>(url, { params })
  return response.data
}

export async function post<T>(url: string, data?: unknown): Promise<T> {
  const response = await request.post<T>(url, data)
  return response.data
}

export default request
