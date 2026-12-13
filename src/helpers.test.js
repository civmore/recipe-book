import { describe, expect, it } from 'vitest'
import { normalizeUrl, splitLines } from './helpers.js'

describe('normalizeUrl', () => {
  it('дописывает https:// к адресу без схемы', () => {
    expect(normalizeUrl('instagram.com/p/abc')).toBe('https://instagram.com/p/abc')
  })

  it('оставляет корректный https-адрес как есть', () => {
    expect(normalizeUrl('https://www.tiktok.com/@user/video/1')).toBe(
      'https://www.tiktok.com/@user/video/1',
    )
  })

  it('возвращает null для пустого значения и пробелов', () => {
    expect(normalizeUrl('')).toBeNull()
    expect(normalizeUrl('   ')).toBeNull()
    expect(normalizeUrl(null)).toBeNull()
  })

  it('не принимает опасные и чужие схемы', () => {
    expect(normalizeUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeUrl('ftp://example.com/file')).toBeNull()
  })

  it('не принимает текст без точки в домене', () => {
    expect(normalizeUrl('просто текст')).toBeNull()
    expect(normalizeUrl('localhost')).toBeNull()
  })
})

describe('splitLines', () => {
  it('разбивает текст на непустые строки', () => {
    expect(splitLines('помидоры\n\nчеснок\n')).toEqual(['помидоры', 'чеснок'])
  })

  it('убирает маркеры и нумерацию списка', () => {
    expect(splitLines('- помидоры\n2. чеснок\n• соль')).toEqual(['помидоры', 'чеснок', 'соль'])
  })

  it('возвращает пустой массив для пустого значения', () => {
    expect(splitLines('')).toEqual([])
    expect(splitLines(undefined)).toEqual([])
  })
})
