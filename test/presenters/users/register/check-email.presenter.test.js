// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import CheckEmailPresenter from '../../../../src/presenters/users/register/check-email.presenter.js'

describe('Users - Register - Check Email presenter', () => {
  describe('when called with an email address', () => {
    it('returns page data for the view', () => {
      const result = CheckEmailPresenter('licences@bigfarm.co.uk')

      expect(result).toEqual({
        email: 'licences@bigfarm.co.uk',
        pageTitle: 'Confirm your email address',
        sendAgainLink: '/ext/users/register/resend-email'
      })
    })
  })

  describe('when called without an email address', () => {
    it('returns page data for the view', () => {
      const result = CheckEmailPresenter()

      expect(result).toEqual({
        email: undefined,
        pageTitle: 'Confirm your email address',
        sendAgainLink: '/ext/users/register/resend-email'
      })
    })
  })
})
