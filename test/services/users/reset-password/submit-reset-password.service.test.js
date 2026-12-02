// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import SubmitResetPasswordService from '../../../../src/services/users/reset-password/submit-reset-password.service.js'

describe('Users - Reset Password - Submit Reset Password service', () => {
  describe('when called with a valid payload', () => {
    it('redirects to the check email page', () => {
      const result = SubmitResetPasswordService({ email: 'licences@bigfarm.co.uk' })

      expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/check-email' })
    })
  })

  describe('when validation fails', () => {
    it('returns page data for the view, with errors', () => {
      const result = SubmitResetPasswordService({ email: 'big.farm' })

      expect(result).toEqual({
        email: 'big.farm',
        error: {
          email: {
            text: 'Enter an email address in the right format, for example, name@example.com'
          },
          errorList: [
            {
              href: '#email',
              text: 'Enter an email address in the right format, for example, name@example.com'
            }
          ]
        },
        pageTitle: 'Reset your password'
      })
    })
  })
})
