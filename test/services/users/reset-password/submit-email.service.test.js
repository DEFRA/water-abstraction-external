// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Things we need to stub
import * as ResetPasswordService from '../../../../src/services/users/reset-password/reset-password.service.js'

// Thing under test
import SubmitEmailService from '../../../../src/services/users/reset-password/submit-email.service.js'

describe('Users - Reset Password - Submit Email service', () => {
  let resetPasswordStub

  beforeEach(() => {
    resetPasswordStub = vi.spyOn(ResetPasswordService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called with a valid payload', () => {
    it('sends the reset password email for the formatted email address', async () => {
      await SubmitEmailService({ email: 'Licences@BigFarm.co.uk' })

      expect(resetPasswordStub).toHaveBeenCalledWith('licences@bigfarm.co.uk')
    })

    it('redirects to the check email page', async () => {
      const result = await SubmitEmailService({ email: 'licences@bigfarm.co.uk' })

      expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/check-email' })
    })
  })

  describe('when validation fails', () => {
    it('does not send the reset password email', async () => {
      await SubmitEmailService({ email: 'big.farm' })

      expect(resetPasswordStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitEmailService({ email: 'big.farm' })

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
