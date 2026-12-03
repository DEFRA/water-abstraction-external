// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as UpdatePasswordByResetDal from '../../../../src/dal/users/update-password-by-reset.dal.js'

// Thing under test
import SubmitChangePasswordService from '../../../../src/services/users/reset-password/submit-change-password.service.js'

describe('Users - Reset Password - Submit Change Password service', () => {
  let payload
  let resetGuid
  let updatePasswordByResetStub

  beforeEach(() => {
    resetGuid = generateUUID()

    updatePasswordByResetStub = vi.spyOn(UpdatePasswordByResetDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called with a valid payload', () => {
    beforeEach(() => {
      payload = { confirmPassword: 'Password1!', password: 'Password1!' }
    })

    it('saves the password for the user with the reset GUID', async () => {
      await SubmitChangePasswordService(resetGuid, payload)

      expect(updatePasswordByResetStub).toHaveBeenCalledWith(resetGuid, 'Password1!')
    })

    it('redirects to the sign in page', async () => {
      const result = await SubmitChangePasswordService(resetGuid, payload)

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
      await SubmitChangePasswordService(resetGuid, payload)

      expect(updatePasswordByResetStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitChangePasswordService(resetGuid, payload)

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
