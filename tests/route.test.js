import { describe, it, expect } from 'vitest'
import { parseHash } from '../src/lib/route.js'

describe('parseHash', () => {
  it('maps hashes to pages', () => {
    expect(parseHash('')).toEqual({ page: 'home' })
    expect(parseHash('#/lessons')).toEqual({ page: 'lessons' })
    expect(parseHash('#/lessons/ruy-lopez')).toEqual({ page: 'lesson', id: 'ruy-lopez' })
    expect(parseHash('#/settings')).toEqual({ page: 'settings' })
  })
})
