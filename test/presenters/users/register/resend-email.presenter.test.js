// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ResendEmailPresenter from '../../../../src/presenters/users/register/resend-email.presenter.js'

describe('Users - Register - Resend Email Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ResendEmailPresenter()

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
