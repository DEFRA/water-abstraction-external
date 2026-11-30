// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewResendEmailService from '../../../../src/services/users/register/view-resend-email.service.js'

describe('Users - Register - Resend Email Service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewResendEmailService()

      expect(result).toEqual({
        backLink: {
          href: '',
          text: 'Back'
        },
        pageTitle: ''
      })
    })
  })
})
