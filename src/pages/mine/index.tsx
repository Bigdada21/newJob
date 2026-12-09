import { Button, Input, Switch, Toast } from 'antd-mobile'
import { useState } from 'react'
import { useUserStore } from '@/store/user'
import { useThemeStore } from '@/store/theme'

export default function Mine() {
  const { name, setName } = useUserStore()
  const { theme, toggle } = useThemeStore()
  const [draft, setDraft] = useState(name)

  return (
    <div className="page">
      <header className="sub-header">
        <h1>我的</h1>
        <p>当前用户：{name}</p>
      </header>

      <section className="panel">
        <h2>修改昵称</h2>
        <Input value={draft} onChange={setDraft} placeholder="请输入昵称" clearable />
        <Button
          block
          color="primary"
          className="mt"
          onClick={() => {
            setName(draft.trim() || '访客')
            Toast.show({ content: '保存成功' })
          }}
        >
          保存
        </Button>
      </section>

      <section className="panel">
        <div className="setting-row">
          <span>暗色模式</span>
          <Switch checked={theme === 'dark'} onChange={toggle} />
        </div>
      </section>
    </div>
  )
}
