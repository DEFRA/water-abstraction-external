// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewResetPasswordService from '../../../../src/services/users/reset-password/view-reset-password.service.js'

describe('Users - Reset Password - View Reset Password service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewResetPasswordService()

      expect(result).toEqual({
        email: null,
        pageTitle: 'Reset your password'
      })
    })
  })
})
