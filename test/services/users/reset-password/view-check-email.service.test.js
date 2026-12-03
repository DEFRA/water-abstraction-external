// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewCheckEmailService from '../../../../src/services/users/reset-password/view-check-email.service.js'

describe('Users - Reset Password - View Check Email service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewCheckEmailService()

      expect(result).toEqual({
        pageTitle: 'Check your email',
        resetPasswordLink: '/ext/users/reset-password/email'
      })
    })
  })
})
