import { useEffect } from 'react'
import { useMatches } from 'react-router-dom'

interface RouteHandle {
  title?: string
}

/**
 * 标题取自路由配置的 handle（见 src/router/index.tsx），
 * 新增页面只需在路由里写 title，无需再维护一份路径映射表。
 * useMatches 需要 data router，项目使用 createBrowserRouter，满足条件。
 */
export default function DocumentTitle() {
  const matches = useMatches()
  const leaf = matches[matches.length - 1]
  const title = (leaf?.handle as RouteHandle | undefined)?.title

  useEffect(() => {
    document.title = title ? `${title} · newJob` : 'newJob'
  }, [title])

  return null
}
