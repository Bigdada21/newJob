import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button, Result } from 'antd-mobile'

interface Props {
  children: ReactNode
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

  handleRetry = (): void => {
    this.setState({ error: null })
    window.location.reload()
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="page-loading">
          <Result
            status="error"
            title="页面出错了"
            description="抱歉，页面遇到了一些问题，请稍后重试。"
          />
          <Button color="primary" onClick={this.handleRetry}>
            重新加载
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
