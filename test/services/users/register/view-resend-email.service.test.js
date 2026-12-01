// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewResendEmailService from '../../../../src/services/users/register/view-resend-email.service.js'

describe('Users - Register - View Resend Email service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewResendEmailService()

      expect(result).toEqual({
        email: null,
        pageTitle: 'Ask for another email'
      })
    })
  })
})
