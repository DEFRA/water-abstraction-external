// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import NewEmailPresenter from '../../../../src/presenters/users/change-email/new-email.presenter.js'

describe('Users - Change Email - New Email Presenter', () => {
  let session

  beforeEach(() => {
    session = {}
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = NewEmailPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        pageTitle: 'Change your email address'
      })
    })
  })
})
