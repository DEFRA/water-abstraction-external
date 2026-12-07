// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import CheckPresenter from '../../../../src/presenters/licences/add/check.presenter.js'

describe('Licences - Add - Check Presenter', () => {
  let session

  beforeEach(() => {
    session = {}
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CheckPresenter(session)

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
