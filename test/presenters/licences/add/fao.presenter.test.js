// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import FaoPresenter from '../../../../src/presenters/licences/add/fao.presenter.js'

describe('Licences - Add - Fao Presenter', () => {
  let session

  beforeEach(() => {
    session = {}
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = FaoPresenter(session)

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
