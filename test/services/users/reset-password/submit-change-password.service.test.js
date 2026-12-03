// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as UpdatePasswordDal from '../../../../src/dal/users/update-password.dal.js'

// Thing under test
import SubmitChangePasswordService from '../../../../src/services/users/reset-password/submit-change-password.service.js'

describe('Users - Reset Password - Submit Change Password service', () => {
  let payload
  let session
  let updatePasswordStub

  beforeEach(() => {
    session = SessionModelStub({ user: { id: 1234 } })

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    updatePasswordStub = vi.spyOn(UpdatePasswordDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called with a valid payload', () => {
    beforeEach(() => {
      payload = { confirmPassword: 'Password1!', password: 'Password1!' }
    })

    it('saves the password for the user in the session', async () => {
      await SubmitChangePasswordService(session.id, payload)

      expect(updatePasswordStub).toHaveBeenCalledWith(1234, 'Password1!')
    })

    it('redirects to the sign in page', async () => {
      const result = await SubmitChangePasswordService(session.id, payload)

      expect(result).toEqual({
        redirectUrl: '/signin'
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { confirmPassword: 'Password2!', password: 'Password1!' }
    })

    it('does not save the password', async () => {
      await SubmitChangePasswordService(session.id, payload)

      expect(updatePasswordStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitChangePasswordService(session.id, payload)

      expect(result).toEqual({
        confirmPassword: 'Password2!',
        error: {
          confirmPassword: {
            text: 'Passwords must match'
          },
          errorList: [
            {
              href: '#confirmPassword',
              text: 'Passwords must match'
            }
          ]
        },
        pageTitle: 'Change your password',
        password: 'Password1!'
      })
    })
  })
})
