// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewResendCheckEmailService from '../../../../src/services/users/register/view-resend-check-email.service.js'

describe('Users - Register - View Resend Check Email service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewResendCheckEmailService()

      expect(result).toEqual({
        pageTitle: 'Confirm your email address'
      })
    })
  })
})
