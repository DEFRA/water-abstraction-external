// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import NewPasswordPresenter from '../../../../src/presenters/users/change-password/new-password.presenter.js'

describe('Users - Change Password - New Password Presenter', () => {
  describe('when called without submitted passwords', () => {
    it('returns page data for the view', () => {
      const result = NewPasswordPresenter()

      expect(result).toEqual({
        confirmPassword: null,
        pageTitle: 'Change your password',
        password: null
      })
    })
  })

  describe('when called with submitted passwords', () => {
    it('returns page data for the view, with the passwords', () => {
      const result = NewPasswordPresenter('Password2!', 'Password1!')

      expect(result).toEqual({
        confirmPassword: 'Password2!',
        pageTitle: 'Change your password',
        password: 'Password1!'
      })
    })
  })
})
