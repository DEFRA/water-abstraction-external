// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import LockedPresenter from '../../../../src/presenters/users/change-password/locked.presenter.js'

describe('Users - Change Password - Locked Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = LockedPresenter()

      expect(result).toEqual({
        licencesLink: '/licences',
        pageTitle: 'Try again later'
      })
    })
  })
})
