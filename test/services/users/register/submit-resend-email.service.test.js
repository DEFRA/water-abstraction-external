// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Things we need to stub
import * as CreateAccountService from '../../../../src/services/users/register/create-account.service.js'

// Thing under test
import SubmitResendEmailService from '../../../../src/services/users/register/submit-resend-email.service.js'

describe('Users - Register - Submit Resend Email service', () => {
  let createAccountStub
  let payload

  beforeEach(() => {
    createAccountStub = vi.spyOn(CreateAccountService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called with a valid payload', () => {
    beforeEach(() => {
      payload = { email: 'Licences@BigFarm.co.uk' }
    })

    it('creates the account for the formatted email address', async () => {
      await SubmitResendEmailService(payload)

      expect(createAccountStub).toHaveBeenCalledWith('licences@bigfarm.co.uk')
    })

    it('redirects to the check email page', async () => {
      const result = await SubmitResendEmailService(payload)

      expect(result).toEqual({ redirectUrl: '/ext/users/register/resend-email/check-email' })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { email: 'big.farm' }
    })

    it('does not create the account', async () => {
      await SubmitResendEmailService(payload)

      expect(createAccountStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitResendEmailService(payload)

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
        pageTitle: 'Ask for another email'
      })
    })
  })
})
