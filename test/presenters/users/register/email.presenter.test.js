// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import EmailPresenter from '../../../../src/presenters/users/register/email.presenter.js'

describe('Users - Register - Email presenter', () => {
  let email

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = EmailPresenter()

      expect(result).toEqual({
        backLink: {
          href: '/ext/users/register',
          text: 'Back'
        },
        email: null,
        pageTitle: 'Create an account'
      })
    })
  })

  describe('the "email" property', () => {
    describe('when an email address has been saved', () => {
      beforeEach(() => {
        email = 'Licences@BigFarm.co.uk'
      })

      it('returns the email address in lowercase', () => {
        const result = EmailPresenter(email)

        expect(result.email).toEqual('licences@bigfarm.co.uk')
      })
    })
  })
})
