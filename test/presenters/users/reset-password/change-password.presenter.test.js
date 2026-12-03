// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ChangePasswordPresenter from '../../../../src/presenters/users/reset-password/change-password.presenter.js'

describe('Users - Reset Password - Change Password Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ChangePasswordPresenter()

      expect(result).toEqual({
        backLink: {
          href: '',
          text: 'Back'
        },
        pageTitle: ''
      })
    })
  })
})
