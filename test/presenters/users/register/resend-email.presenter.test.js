// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ResendEmailPresenter from '../../../../src/presenters/users/register/resend-email.presenter.js'

describe('Users - Register - Resend Email Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ResendEmailPresenter()

      expect(result).toEqual({
        email: null,
        pageTitle: 'Ask for another email'
      })
    })
  })

  describe('the "email" property', () => {
    describe('when an email address has been entered', () => {
      it('returns the email address in lowercase', () => {
        const result = ResendEmailPresenter('Licences@BigFarm.co.uk')

        expect(result.email).toEqual('licences@bigfarm.co.uk')
      })
    })
  })
})
