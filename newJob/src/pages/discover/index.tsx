import { List, Switch, Toast } from 'antd-mobile'
import { useState } from 'react'

export default function Discover() {
  const [pushEnabled, setPushEnabled] = useState(true)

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
