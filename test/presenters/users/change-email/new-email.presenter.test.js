// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import NewEmailPresenter from '../../../../src/presenters/users/change-email/new-email.presenter.js'

describe('Users - Change Email - New Email Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = NewEmailPresenter()

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        confirmEmail: null,
        email: null,
        pageTitle: 'Change your email address'
      })
    })
  })

  describe('when called with submitted email addresses', () => {
    it('returns page data for the view, with the submitted values', () => {
      const result = NewEmailPresenter('confirm@example.com', 'new@example.com')

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        confirmEmail: 'confirm@example.com',
        email: 'new@example.com',
        pageTitle: 'Change your email address'
      })
    })
  })
})
