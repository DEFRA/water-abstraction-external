// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import SuccessPresenter from '../../../../src/presenters/users/change-password/success.presenter.js'

describe('Users - Change Password - Success Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = SuccessPresenter()

      expect(result).toEqual({
        licencesLink: '/licences',
        pageTitle: 'Your password has been changed'
      })
    })
  })
})
