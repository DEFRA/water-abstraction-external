// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUserId, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as RecordPasswordAttemptDal from '../../../../src/dal/users/record-password-attempt.dal.js'
import * as ResetPasswordAttemptsDal from '../../../../src/dal/users/reset-password-attempts.dal.js'
import * as VerifyPasswordService from '../../../../src/services/users/verify-password.service.js'

// Thing under test
import SubmitCurrentPasswordService from '../../../../src/services/users/change-password/submit-current-password.service.js'

describe('Users - Change Password - Submit Current Password Service', () => {
  let auth
  let payload
  let recordPasswordAttemptStub
  let resetPasswordAttemptsStub
  let session
  let sessionData
  let user
  let userReauthentication
  let verifyPasswordStub

  beforeEach(() => {
    user = { id: generateUUID(), userId: generateUserId() }

    auth = { credentials: { user } }

    payload = { password: 'Password1!' }
    sessionData = {}

    userReauthentication = { attempts: 0, id: generateUUID(), userId: user.userId }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    recordPasswordAttemptStub = vi.spyOn(RecordPasswordAttemptDal, 'default').mockResolvedValue(userReauthentication)
    resetPasswordAttemptsStub = vi.spyOn(ResetPasswordAttemptsDal, 'default').mockResolvedValue()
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

    it('records the attempt', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(recordPasswordAttemptStub).toHaveBeenCalledWith(user.userId)
    })

    it('resets the attempts', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(resetPasswordAttemptsStub).toHaveBeenCalledWith(user.userId)
    })

    it('saves the submitted value', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(result).toEqual({ redirectUrl: `/ext/users/change-password/${session.id}/new-password` })
    })
  })

  describe('when the user has not gone over the maximum number of attempts', () => {
    beforeEach(() => {
      userReauthentication.attempts = 10
    })

    it('does not lock the user out', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(result).toEqual({ redirectUrl: `/ext/users/change-password/${session.id}/new-password` })
    })
  })

  describe('when the user has gone over the maximum number of attempts', () => {
    beforeEach(() => {
      userReauthentication.attempts = 11
    })

    it('locks the user out', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(result).toEqual({ redirectUrl: '/ext/users/change-password/locked' })
    })

    it('does not reset the attempts', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(resetPasswordAttemptsStub).not.toHaveBeenCalled()
    })

    it('does not save the submitted value', async () => {
      await SubmitCurrentPasswordService(session.id, payload, auth)

      expect(session.$update).not.toHaveBeenCalled()
    })

    describe("and the password does not match the one saved against the user's account", () => {
      beforeEach(() => {
        payload = { password: 'Password2!' }

        verifyPasswordStub.mockResolvedValue(false)
      })

      it('locks the user out', async () => {
        const result = await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(result).toEqual({ redirectUrl: '/ext/users/change-password/locked' })
      })
    })
  })

  describe('when validation fails', () => {
    describe('because no password was entered', () => {
      beforeEach(() => {
        payload = {}
      })

      it('records the attempt', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(recordPasswordAttemptStub).toHaveBeenCalledWith(user.userId)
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

    describe('because the password could not be valid', () => {
      beforeEach(() => {
        payload = { password: 'password' }

        verifyPasswordStub.mockResolvedValue(false)
      })

      it('records the attempt', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(recordPasswordAttemptStub).toHaveBeenCalledWith(user.userId)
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

      it('records the attempt', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(recordPasswordAttemptStub).toHaveBeenCalledWith(user.userId)
      })

      it('does not reset the attempts', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

        expect(resetPasswordAttemptsStub).not.toHaveBeenCalled()
      })

      it('does not save the submitted value', async () => {
        await SubmitCurrentPasswordService(session.id, payload, auth)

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
