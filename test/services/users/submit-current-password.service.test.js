// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUserId, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as RecordBadLoginService from '../../../src/services/users/record-bad-login.service.js'
import * as ResetBadLoginsDal from '../../../src/dal/users/reset-bad-logins.dal.js'
import * as VerifyPasswordService from '../../../src/services/users/verify-password.service.js'

// Thing under test
import SubmitCurrentPasswordService from '../../../src/services/users/submit-current-password.service.js'

describe('Users - Submit Current Password Service', () => {
  let auth
  let recordBadLoginStub
  let payload
  let redirectUrl
  let resetBadLoginsStub
  let session
  let sessionData
  let sessionId
  let user
  let verifyPasswordStub

  beforeEach(() => {
    user = { id: generateUUID(), userId: generateUserId(), username: 'licences@bigfarm.co.uk' }

    auth = { credentials: { user } }

    payload = { password: 'Password1!' }

    sessionId = generateUUID()
    redirectUrl = `/ext/users/change-password/${sessionId}/new-password`
    sessionData = { id: sessionId, redirectUrl }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    recordBadLoginStub = vi.spyOn(RecordBadLoginService, 'default').mockResolvedValue(false)
    resetBadLoginsStub = vi.spyOn(ResetBadLoginsDal, 'default').mockResolvedValue()
    verifyPasswordStub = vi.spyOn(VerifyPasswordService, 'default').mockResolvedValue(true)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it("verifies the password against the signed in user's account", async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(verifyPasswordStub).toHaveBeenCalledWith(user.id, 'Password1!')
    })

    it('resets the bad logins', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(resetBadLoginsStub).toHaveBeenCalledWith(user.id)
    })

    it('does not record a bad login', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(recordBadLoginStub).not.toHaveBeenCalled()
    })

    it('saves that the password has been confirmed', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(session.passwordConfirmed).toBe(true)
      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(result).toEqual({ redirectUrl })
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

      it('records a bad login', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(recordBadLoginStub).toHaveBeenCalledWith(user.id, 'licences@bigfarm.co.uk')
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

    describe("because the password does not match the one saved against the user's account", () => {
      beforeEach(() => {
        payload = { password: 'Password2!' }

        verifyPasswordStub.mockResolvedValue(false)
      })

      it('records a bad login', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(recordBadLoginStub).toHaveBeenCalledWith(user.id, 'licences@bigfarm.co.uk')
      })

      it('does not reset the bad logins', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(resetBadLoginsStub).not.toHaveBeenCalled()
      })

      it('does not save that the password has been confirmed', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(session.passwordConfirmed).toBeUndefined()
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

      describe('and the account is locked', () => {
        beforeEach(() => {
          recordBadLoginStub.mockResolvedValue(true)
        })

        it('signs the user out', async () => {
          const result = await SubmitCurrentPasswordService(session.id, payload, auth)

          expect(result).toEqual({ redirectUrl: '/signout' })
        })
      })
    })
  })
})
