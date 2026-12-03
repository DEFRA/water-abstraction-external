// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Thing under test
import ChangePasswordPresenter from '../../../../src/presenters/users/reset-password/change-password.presenter.js'

describe('Users - Reset Password - Change Password presenter', () => {
  let session

  describe('when called', () => {
    beforeEach(() => {
      session = SessionModelStub({})
    })

    it('returns page data for the view', () => {
      const result = ChangePasswordPresenter(session)

      expect(result).toEqual({
        confirmPassword: null,
        pageTitle: 'Change your password',
        password: null
      })
    })
  })

  describe('when the passwords have been entered', () => {
    beforeEach(() => {
      session = SessionModelStub({})

      session.confirmPassword = 'Password2!'
      session.password = 'Password1!'
    })

    it('returns the passwords entered', () => {
      const result = ChangePasswordPresenter(session)

      expect(result).toEqual({
        confirmPassword: 'Password2!',
        pageTitle: 'Change your password',
        password: 'Password1!'
      })
    })
  })
})
