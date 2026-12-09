import { TabBar } from 'antd-mobile'
import { AppOutline, CompassOutline, UserOutline } from 'antd-mobile-icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ScrollToTop from '@/components/ScrollToTop'
import DocumentTitle from '@/components/DocumentTitle'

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
        <Outlet />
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
