import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const titles: Record<string, string> = {
  '/': '首页',
  '/discover': '发现',
  '/mine': '我的',
}

export default function DocumentTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = titles[pathname] ? `${titles[pathname]} · newJob` : 'newJob'
  }, [pathname])

  return null
}
