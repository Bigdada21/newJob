import { beforeEach, describe, expect, it } from 'vitest'
import { useUserStore } from './user'

describe('useUserStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useUserStore.setState({ name: '访客' })
  })

  it('默认名称为访客', () => {
    expect(useUserStore.getState().name).toBe('访客')
  })

  it('setName 更新名称', () => {
    useUserStore.getState().setName('张三')
    expect(useUserStore.getState().name).toBe('张三')
  })

  it('名称变更被持久化到 localStorage', () => {
    useUserStore.getState().setName('李四')
    const raw = localStorage.getItem('user-store')
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!).state.name).toBe('李四')
  })
})
