import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button, Result } from '@/ui'

interface Props {
  children: ReactNode
  /** 自定义兜底 UI；retry 用于局部重试（不刷新整页）。 */
  fallback?: (retry: () => void) => ReactNode
}

interface State {
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] 渲染异常:', error, info.componentStack)
  }

  /** 页面级边界：清空错误后重新渲染子树，不刷新整页。 */
  handleReset = (): void => {
    this.setState({ error: null })
  }

  /** 顶层边界：整体重载，确保拿到干净的运行环境（不做多余的 setState）。 */
  handleReload = (): void => {
    window.location.reload()
  }

  render(): ReactNode {
    if (this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.handleReset)
      }
      return (
        <div className="page-loading">
          <Result
            status="error"
            title="页面出错了"
            description="抱歉，页面遇到了一些问题，请稍后重试。"
          />
          <Button color="primary" onClick={this.handleReload}>
            重新加载
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
