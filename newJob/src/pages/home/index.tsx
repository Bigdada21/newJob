import { Button, NoticeBar, Tag, Toast } from 'antd-mobile'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="page">
      <header className="hero">
        <h1>newJob</h1>
        <p>React + Ant Design Mobile 移动端脚手架</p>
        <Tag color="default" fill="outline">
          Vite · TypeScript · antd-mobile
        </Tag>
      </header>

      <NoticeBar className="notice" content="按 375px 设计稿写 px，构建时自动换算为 rem。" />

      <section className="panel">
        <h2>技术栈</h2>
        <ul className="feature-list">
          <li>React 19 + TypeScript 严格模式</li>
          <li>Vite 7 构建与热更新</li>
          <li>antd-mobile 移动端组件与中文语言包</li>
          <li>React Router 路由 + 懒加载</li>
          <li>Zustand 状态管理 + Axios 请求封装</li>
          <li>rem 适配 + 刘海屏安全区适配</li>
        </ul>
      </section>

      <section className="panel">
        <h2>快速体验</h2>
        <Button
          block
          color="primary"
          onClick={() => {
            Toast.show({ content: '脚手架已就绪' })
          }}
        >
          点我试试
        </Button>
        <Button block className="mt" onClick={() => navigate('/discover')}>
          前往发现页
        </Button>
      </section>
    </div>
  )
}
