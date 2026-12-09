import { beforeEach, describe, expect, it } from 'vitest'
import { storage } from './storage'

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('读写普通数据', () => {
    storage.set('key', { a: 1 })
    expect(storage.get('key', null)).toEqual({ a: 1 })
  })

  it('键不存在时返回默认值', () => {
    expect(storage.get('missing', 'fallback')).toBe('fallback')
  })

  it('解析失败时返回默认值', () => {
    localStorage.setItem('bad', 'not-json')
    expect(storage.get('bad', 'fallback')).toBe('fallback')
  })

  it('删除数据', () => {
    storage.set('key', 'value')
    storage.remove('key')
    expect(storage.get('key', null)).toBeNull()
  })

  it('token 读写与删除', () => {
    storage.setToken('abc123')
    expect(storage.getToken()).toBe('abc123')
    storage.removeToken()
    expect(storage.getToken()).toBeNull()
  })
})
