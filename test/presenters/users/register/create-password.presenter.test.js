// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import CreatePasswordPresenter from '../../../../src/presenters/users/register/create-password.presenter.js'

describe('Users - Register - Create Password presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CreatePasswordPresenter()

      expect(result).toEqual({
        confirmPassword: null,
        pageTitle: 'Create a password',
        password: null
      })
    })
  })

  describe('when the passwords have been entered', () => {
    it('returns the passwords entered', () => {
      const result = CreatePasswordPresenter('Password2!', 'Password1!')

      expect(result).toEqual({
        confirmPassword: 'Password2!',
        pageTitle: 'Create a password',
        password: 'Password1!'
      })
    })
  })
})
