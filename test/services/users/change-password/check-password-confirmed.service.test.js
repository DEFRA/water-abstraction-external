// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Thing under test
import CheckPasswordConfirmedService from '../../../../src/services/users/change-password/check-password-confirmed.service.js'

describe('Users - Change Password - Check Password Confirmed service', () => {
  let session
  let sessionData

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-16T10:00:00.000Z'), toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('when the password was confirmed 10 minutes ago', () => {
    beforeEach(() => {
      sessionData = { passwordConfirmedAt: '2026-12-16T09:50:00.000Z' }

      session = SessionModelStub(sessionData)
    })

    it('returns true', () => {
      const result = CheckPasswordConfirmedService(session)

      expect(result).toBe(true)
    })
  })

  describe('when the password was confirmed more than 10 minutes ago', () => {
    beforeEach(() => {
      sessionData = { passwordConfirmedAt: '2026-12-16T09:49:59.000Z' }

      session = SessionModelStub(sessionData)
    })

    it('returns false', () => {
      const result = CheckPasswordConfirmedService(session)

      expect(result).toBe(false)
    })
  })

  describe('when the password has not been confirmed', () => {
    beforeEach(() => {
      sessionData = {}

      session = SessionModelStub(sessionData)
    })

    it('returns false', () => {
      const result = CheckPasswordConfirmedService(session)

      expect(result).toBe(false)
    })
  })
})
