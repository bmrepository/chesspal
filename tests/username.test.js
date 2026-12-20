import { describe, it, expect } from 'vitest'
import { randomUsername, validateUsername } from '../src/lib/username.js'

describe('usernames', () => {
  it('generates valid random names', () => {
    for (let i = 0; i < 200; i++) {
      const name = randomUsername()
      expect(validateUsername(name), name).toBeNull()
    }
  })

  it('rejects bad names', () => {
    expect(validateUsername('ab')).toMatch(/at least/)
    expect(validateUsername('a'.repeat(21))).toMatch(/at most/)
    expect(validateUsername('hello world')).toMatch(/letters/)
    expect(validateUsername('Magnus_C')).toBeNull()
  })
})
