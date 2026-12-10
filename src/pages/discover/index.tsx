import { useEffect, useRef, useState } from 'react'
import { List, Switch, Toast } from '@/ui'
import { get } from '@/api/request'

interface DemoResponse {
  ok: boolean
}

export default function Discover() {
  const [pushEnabled, setPushEnabled] = useState(true)
  const [requestState, setRequestState] = useState('尚未请求')
  const controllerRef = useRef<AbortController | null>(null)

  // 组件卸载时取消未完成的请求，演示 RequestOptions.signal 的用法
  useEffect(() => () => controllerRef.current?.abort(), [])

  async function runDemo(): Promise<void> {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setRequestState('请求中…')
    try {
      const data = await get<DemoResponse>('/demo', undefined, {
        signal: controller.signal,
        skipErrorToast: true, // 结果展示在列表里，不额外弹错误 Toast
      })
      setRequestState(data.ok ? '请求成功' : '返回异常')
    } catch {
      setRequestState('请求失败（请检查 API_PROXY_TARGET）')
    }
  }

  return (
    <div className="page">
      <header className="sub-header">
        <h1>发现</h1>
        <p>在这里查看更多页面与组件示例</p>
      </header>

      <section className="panel">
        <h2>设置示例</h2>
        <List>
          <List.Item
            extra={
              <Switch
                checked={pushEnabled}
                onChange={(value) => {
                  setPushEnabled(value)
                  Toast.show({ content: value ? '已开启消息推送' : '已关闭消息推送' })
                }}
              />
            }
          >
            消息推送
          </List.Item>
          <List.Item arrow="horizontal" onClick={() => void runDemo()}>
            请求演示（get /demo）
          </List.Item>
          <List.Item extra={<span>{requestState}</span>}>请求状态</List.Item>
          <List.Item arrow="horizontal" onClick={() => Toast.show({ content: '示例中' })}>
            清除缓存
          </List.Item>
          <List.Item arrow="horizontal" onClick={() => Toast.show({ content: '示例中' })}>
            关于我们
          </List.Item>
        </List>
      </section>
    </div>
  )
}
