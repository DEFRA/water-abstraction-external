// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as UpdateUserPasswordDal from '../../../../src/dal/users/update-user-password.dal.js'

// Thing under test
import SubmitNewPasswordService from '../../../../src/services/users/change-password/submit-new-password.service.js'

describe('Users - Change Password - New Password Service', () => {
  let auth
  let deleteSessionStub
  let payload
  let session
  let sessionData
  let updateUserPasswordStub
  let userId

  beforeEach(() => {
    userId = generateUUID()

    auth = { credentials: { user: { id: userId } } }

    payload = { confirmPassword: 'Password1!', password: 'Password1!' }
    sessionData = { passwordConfirmed: true }

    session = SessionModelStub(sessionData)

    deleteSessionStub = vi.spyOn(DeleteSessionDal, 'default').mockResolvedValue()
    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    updateUserPasswordStub = vi.spyOn(UpdateUserPasswordDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it("saves the new password against the signed in user's account", async () => {
      await SubmitNewPasswordService(session.id, payload, auth)

      expect(updateUserPasswordStub).toHaveBeenCalledWith(userId, 'Password1!')
    })

    it('deletes the session', async () => {
      await SubmitNewPasswordService(session.id, payload, auth)

      expect(deleteSessionStub).toHaveBeenCalledWith(session.id)
    })

    it('continues the journey', async () => {
      const result = await SubmitNewPasswordService(session.id, payload, auth)

      expect(result).toEqual({})
    })
  })

  describe('when the current password has not been confirmed', () => {
    beforeEach(() => {
      session = SessionModelStub({})

      FetchSessionDal.default.mockResolvedValue(session)
    })

    it("does not save the new password against the signed in user's account", async () => {
      await expect(SubmitNewPasswordService(session.id, payload, auth)).rejects.toThrow()

      expect(updateUserPasswordStub).not.toHaveBeenCalled()
    })

    it('throws an error', async () => {
      await expect(SubmitNewPasswordService(session.id, payload, auth)).rejects.toThrow(
        'Current password not confirmed'
      )
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it("does not save the new password against the signed in user's account", async () => {
      await SubmitNewPasswordService(session.id, payload, auth)

      expect(updateUserPasswordStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitNewPasswordService(session.id, payload, auth)

      expect(result).toEqual({
        confirmPassword: null,
        error: {
          confirmPassword: {
            text: 'Passwords must match'
          },
          errorList: [
            {
              href: '#password',
              text: 'Your password must be at least 8 characters long'
            },
            {
              href: '#confirmPassword',
              text: 'Passwords must match'
            }
          ],
          password: {
            text: 'Your password must be at least 8 characters long'
          }
        },
        pageTitle: 'Change your password',
        password: null
      })
    })
  })
})
