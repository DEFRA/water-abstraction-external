// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ResendCheckEmailPresenter from '../../../../src/presenters/users/register/resend-check-email.presenter.js'

describe('Users - Register - Resend Check Email presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ResendCheckEmailPresenter()

      expect(result).toEqual({
        pageTitle: 'Confirm your email address'
      })
    })
  })
})
