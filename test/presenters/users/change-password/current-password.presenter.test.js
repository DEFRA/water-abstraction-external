// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import CurrentPasswordPresenter from '../../../../src/presenters/users/change-password/current-password.presenter.js'

describe('Users - Change Password - Current Password Presenter', () => {
  let session

  beforeEach(() => {
    session = {}
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CurrentPasswordPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        pageTitle: 'For security, confirm your password first'
      })
    })
  })
})
