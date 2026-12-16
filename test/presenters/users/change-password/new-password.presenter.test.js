// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import NewPasswordPresenter from '../../../../src/presenters/users/change-password/new-password.presenter.js'

describe('Users - Change Password - New Password Presenter', () => {
  let session

  beforeEach(() => {
    session = {}
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = NewPasswordPresenter(session)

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
