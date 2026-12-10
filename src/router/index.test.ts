import { describe, expect, it } from 'vitest'
import { router } from './index'

describe('router', () => {
  it('根路径挂载布局，子路由同时声明标题 handle', () => {
    const root = router.routes[0]
    expect(root?.path).toBe('/')
    expect(root?.children?.[0]?.handle).toEqual({ title: '首页' })
    expect(root?.children?.[1]?.handle).toEqual({ title: '发现' })
    expect(root?.children?.[2]?.handle).toEqual({ title: '我的' })
  })

  it('包含覆盖未知路径的兜底路由', () => {
    expect(router.routes[0]?.children?.at(-1)?.path).toBe('*')
  })
})
