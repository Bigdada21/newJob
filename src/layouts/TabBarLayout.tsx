import { Button, Result, TabBar } from '@/ui'
import { AppOutline, CompassOutline, UserOutline } from 'antd-mobile-icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ScrollToTop from '@/components/ScrollToTop'
import DocumentTitle from '@/components/DocumentTitle'
import ErrorBoundary from '@/components/ErrorBoundary'

const tabs = [
  { key: '/', title: '首页', icon: <AppOutline /> },
  { key: '/discover', title: '发现', icon: <CompassOutline /> },
  { key: '/mine', title: '我的', icon: <UserOutline /> },
]

export default function TabBarLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <ScrollToTop />
      <DocumentTitle />
      <main className="app-content">
        {/* 页面级错误边界：只替换内容区，底部 TabBar 保留，用户仍可切换到其他页面 */}
        <ErrorBoundary
          fallback={(retry) => (
            <div className="page page-error">
              <Result
                status="error"
                title="页面加载失败"
                description="该页面暂时无法展示，可重试或先切换到其他页面。"
              />
              <Button color="primary" onClick={retry}>
                重试
              </Button>
            </div>
          )}
        >
          <Outlet />
        </ErrorBoundary>
      </main>
      <nav className="tabbar-wrap">
        <TabBar activeKey={location.pathname} onChange={(key) => navigate(key)}>
          {tabs.map((tab) => (
            <TabBar.Item key={tab.key} icon={tab.icon} title={tab.title} />
          ))}
        </TabBar>
      </nav>
    </div>
  )
}
