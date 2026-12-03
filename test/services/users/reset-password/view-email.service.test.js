// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewEmailService from '../../../../src/services/users/reset-password/view-email.service.js'

describe('Users - Reset Password - View Email service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewEmailService()

      expect(result).toEqual({
        email: null,
        pageTitle: 'Reset your password'
      })
    })
  })
})
