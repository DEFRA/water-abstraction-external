// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ResetPasswordPresenter from '../../../src/presenters/users/reset-password.presenter.js'

describe('Users - Reset Password Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ResetPasswordPresenter()

      expect(result).toEqual({
        email: null,
        pageTitle: 'Reset your password'
      })
    })
  })

  describe('the "email" property', () => {
    describe('when an email address has been entered', () => {
      it('returns the email address in lowercase', () => {
        const result = ResetPasswordPresenter('Licences@BigFarm.co.uk')

        expect(result.email).toEqual('licences@bigfarm.co.uk')
      })
    })
  })
})
