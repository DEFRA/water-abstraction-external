// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ChangePasswordPresenter from '../../../../src/presenters/users/reset-password/change-password.presenter.js'

describe('Users - Reset Password - Change Password Presenter', () => {
  describe('when called without submitted passwords', () => {
    it('returns page data for the view', () => {
      const result = ChangePasswordPresenter()

      expect(result).toEqual({
        confirmPassword: null,
        pageTitle: 'Change your password',
        password: null
      })
    })
  })

  describe('when called with submitted passwords', () => {
    it('returns page data for the view, with the passwords', () => {
      const result = ChangePasswordPresenter('Password2!', 'Password1!')

      expect(result).toEqual({
        confirmPassword: 'Password2!',
        pageTitle: 'Change your password',
        password: 'Password1!'
      })
    })
  })
})
