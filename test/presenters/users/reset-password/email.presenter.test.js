// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import EmailPresenter from '../../../../src/presenters/users/reset-password/email.presenter.js'

describe('Users - Reset Password - Email Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = EmailPresenter()

      expect(result).toEqual({
        email: null,
        pageTitle: 'Reset your password'
      })
    })
  })

  describe('the "email" property', () => {
    describe('when an email address has been entered', () => {
      it('returns the email address in lowercase', () => {
        const result = EmailPresenter('Licences@BigFarm.co.uk')

        expect(result.email).toEqual('licences@bigfarm.co.uk')
      })
    })
  })
})
