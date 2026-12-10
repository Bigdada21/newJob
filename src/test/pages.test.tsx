import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ChangeEvent, ReactElement, ReactNode } from 'react'
import { createMemoryRouter, MemoryRouter, Route, RouterProvider, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Home from '@/pages/home'
import Discover from '@/pages/discover'
import Mine from '@/pages/mine'
import TabBarLayout from '@/layouts/TabBarLayout'
import { useThemeStore } from '@/store/theme'
import { useUserStore } from '@/store/user'

const mocks = vi.hoisted(() => ({ showToast: vi.fn(), getDemo: vi.fn() }))

vi.mock('@/ui', async () => {
  const React = await vi.importActual<typeof import('react')>('react')
  const el = React.createElement

  const TabBarItem = ({
    title,
    onChange,
    itemKey,
  }: {
    title: string
    onChange?: (key: string) => void
    itemKey?: string
  }) => el('button', { 'data-key': itemKey, onClick: () => onChange?.(itemKey!) }, title)

  const TabBar = ({
    activeKey,
    onChange,
    children,
  }: {
    activeKey: string
    onChange: (key: string) => void
    children: ReactNode
  }) =>
    el(
      'nav',
      { 'data-active': activeKey },
      React.Children.map(children as ReactElement[], (child) =>
        React.cloneElement(child, { onChange, itemKey: child.key } as never),
      ),
    )

  return {
    Toast: { show: mocks.showToast },
    Result: ({ title, description }: { title: string; description?: string }) =>
      el('div', null, title, description),
    Button: ({ children, onClick }: { children?: ReactNode; onClick?: () => void }) =>
      el('button', { onClick }, children),
    NoticeBar: ({ content }: { content: string }) => el('div', null, content),
    Tag: ({ children }: { children?: ReactNode }) => el('span', null, children),
    Input: ({
      value,
      onChange,
      placeholder,
    }: {
      value: string
      onChange: (v: string) => void
      placeholder?: string
    }) =>
      el('input', {
        value,
        placeholder,
        onChange: (e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
      }),
    Switch: ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) =>
      el('button', {
        role: 'switch',
        'aria-checked': checked,
        onClick: () => onChange(!checked),
      }),
    List: Object.assign(({ children }: { children?: ReactNode }) => el('div', null, children), {
      Item: ({
        children,
        onClick,
        extra,
      }: {
        children?: ReactNode
        onClick?: () => void
        extra?: ReactNode
      }) => el('div', { onClick }, children, extra),
    }),
    TabBar: Object.assign(TabBar, { Item: TabBarItem }),
  }
})

vi.mock('@/api/request', () => ({ get: mocks.getDemo }))

vi.mock('antd-mobile-icons', async () => {
  const React = await vi.importActual<typeof import('react')>('react')
  const Icon = () => React.createElement('span', null, 'icon')
  return { AppOutline: Icon, CompassOutline: Icon, UserOutline: Icon }
})

function renderWithRouter(ui: ReactElement, path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={ui} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('页面渲染与交互', () => {
  beforeEach(() => {
    localStorage.clear()
    mocks.showToast.mockClear()
    mocks.getDemo.mockReset()
    useUserStore.setState({ name: '访客' })
    useThemeStore.setState({ theme: 'light' })
  })

  it('首页渲染技术栈与提示', () => {
    renderWithRouter(<Home />)
    expect(screen.getByRole('heading', { name: 'newJob' })).toBeInTheDocument()
    expect(screen.getByText(/按 375px 设计稿写 px/)).toBeInTheDocument()
    expect(screen.getByText(/Zustand 状态管理/)).toBeInTheDocument()
  })

  it('首页按钮弹出 Toast', () => {
    renderWithRouter(<Home />)
    fireEvent.click(screen.getByText('点我试试'))
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '脚手架已就绪' })
  })

  it('发现页开关切换会提示', () => {
    renderWithRouter(<Discover />)
    expect(screen.getByText('消息推送')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('switch'))
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '已关闭消息推送' })
  })

  it('发现页请求演示展示请求结果', async () => {
    mocks.getDemo.mockResolvedValue({ ok: true })
    renderWithRouter(<Discover />)
    fireEvent.click(screen.getByText('请求演示（get /demo）'))
    await waitFor(() => expect(screen.getByText('请求成功')).toBeInTheDocument())
    expect(mocks.getDemo).toHaveBeenCalledWith('/demo', undefined, expect.any(Object))
  })

  it('发现页请求失败时展示失败提示', async () => {
    mocks.getDemo.mockRejectedValue(new Error('offline'))
    renderWithRouter(<Discover />)
    fireEvent.click(screen.getByText('请求演示（get /demo）'))
    await waitFor(() =>
      expect(screen.getByText('请求失败（请检查 API_PROXY_TARGET）')).toBeInTheDocument(),
    )
  })

  it('首页"前往发现页"按钮可点击', () => {
    renderWithRouter(<Home />)
    fireEvent.click(screen.getByText('前往发现页'))
  })

  it('我的页修改昵称会写入 store', () => {
    renderWithRouter(<Mine />)
    fireEvent.change(screen.getByPlaceholderText('请输入昵称'), { target: { value: '张三' } })
    fireEvent.click(screen.getByText('保存'))
    expect(useUserStore.getState().name).toBe('张三')
    expect(mocks.showToast).toHaveBeenCalledWith({ content: '保存成功' })
  })

  it('我的页空昵称回退为访客', () => {
    renderWithRouter(<Mine />)
    fireEvent.change(screen.getByPlaceholderText('请输入昵称'), { target: { value: '   ' } })
    fireEvent.click(screen.getByText('保存'))
    expect(useUserStore.getState().name).toBe('访客')
  })

  it('我的页暗色模式开关切换主题', () => {
    renderWithRouter(<Mine />)
    fireEvent.click(screen.getByRole('switch'))
    expect(useThemeStore.getState().theme).toBe('dark')
  })
})

/** TabBarLayout 内的 DocumentTitle 用 useMatches，必须用 data router 渲染 */
function renderLayout() {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <TabBarLayout />,
        children: [
          { index: true, element: <div>首页内容区</div> },
          { path: 'discover', element: <div>发现内容区</div> },
          { path: 'mine', element: <div>我的内容区</div> },
        ],
      },
    ],
    { initialEntries: ['/'] },
  )
  render(<RouterProvider router={router} />)
}

describe('TabBarLayout', () => {
  it('渲染三个 Tab 与当前页面内容', () => {
    renderLayout()
    expect(screen.getByText('首页内容区')).toBeInTheDocument()
    expect(screen.getByText('首页')).toBeInTheDocument()
    expect(screen.getByText('发现')).toBeInTheDocument()
    expect(screen.getByText('我的')).toBeInTheDocument()
  })

  it('点击 Tab 触发路由跳转', () => {
    renderLayout()
    fireEvent.click(screen.getByText('发现'))
    expect(screen.getByText('发现内容区')).toBeInTheDocument()
  })
})
