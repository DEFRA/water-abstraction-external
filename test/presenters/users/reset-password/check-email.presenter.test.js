// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import CheckEmailPresenter from '../../../../src/presenters/users/reset-password/check-email.presenter.js'

describe('Users - Reset Password - Check Email presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CheckEmailPresenter()

      expect(result).toEqual({
        pageTitle: 'Check your email',
        resetPasswordLink: '/ext/users/reset-password/email'
      })
    })
  })
})
