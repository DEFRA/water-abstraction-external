// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import SecurityCodePresenter from '../../../../src/presenters/licences/register/security-code.presenter.js'

describe('Licences - Register - Security Code Presenter', () => {
  let session

  beforeEach(() => {
    session = {}
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = SecurityCodePresenter(session)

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
