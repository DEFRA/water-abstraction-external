// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as VerifyPasswordService from '../../../../src/services/users/verify-password.service.js'

// Thing under test
import SubmitCurrentPasswordService from '../../../../src/services/users/change-password/submit-current-password.service.js'

describe('Users - Change Password - Submit Current Password Service', () => {
  let auth
  let payload
  let session
  let sessionData
  let userId
  let verifyPasswordStub

  beforeEach(() => {
    userId = generateUUID()

    auth = { credentials: { user: { id: userId } } }

    payload = { password: 'Password1!' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    verifyPasswordStub = vi.spyOn(VerifyPasswordService, 'default').mockResolvedValue(true)

    vi.useFakeTimers({ now: new Date('2026-12-16T10:00:00.000Z'), toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it("verifies the password against the signed in user's account", async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(verifyPasswordStub).toHaveBeenCalledWith(userId, 'Password1!')
    })

    it('saves the time the password was confirmed', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(session.passwordConfirmedAt).toEqual('2026-12-16T10:00:00.000Z')
      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    describe('because no password was entered', () => {
      beforeEach(() => {
        payload = {}
      })

      it('does not verify the password', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(verifyPasswordStub).not.toHaveBeenCalled()
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(result).toEqual({
          backLink: {
            href: '/account',
            text: 'Back'
          },
          error: {
            errorList: [
              {
                href: '#password',
                text: 'Enter your password'
              }
            ],
            password: {
              text: 'Enter your password'
            }
          },
          pageTitle: 'For security, confirm your password first'
        })
      })
    })

    describe("because the password does not match the one saved against the user's account", () => {
      beforeEach(() => {
        payload = { password: 'Password2!' }

        verifyPasswordStub.mockResolvedValue(false)
      })

      it('does not save the time the password was confirmed', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(session.passwordConfirmedAt).toBeUndefined()
        expect(session.$update).not.toHaveBeenCalled()
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(result).toEqual({
          backLink: {
            href: '/account',
            text: 'Back'
          },
          error: {
            errorList: [
              {
                href: '#password',
                text: 'Check your password'
              }
            ],
            password: {
              text: 'Check your password'
            }
          },
          pageTitle: 'For security, confirm your password first'
        })
      })
    })
  })
})
