import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 路由切换后回到页面顶部，避免移动端切 Tab 时保留上一页滚动位置。
 * 用 useLayoutEffect 在浏览器绘制前滚动，防止闪一帧旧位置。
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
