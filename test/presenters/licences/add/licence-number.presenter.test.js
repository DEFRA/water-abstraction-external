// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import LicenceNumberPresenter from '../../../../src/presenters/licences/add/licence-number.presenter.js'

describe('Licences - Add - Licence Number Presenter', () => {
  let session
  let sessionId

  beforeEach(() => {
    sessionId = generateUUID()

    session = { id: sessionId }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = LicenceNumberPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: '/licences',
          text: 'Back'
        },
        licenceRef: null,
        pageTitle: 'Add a licence'
      })
    })

    describe('the "licenceRef" property', () => {
      describe('when a licence number has been entered', () => {
        beforeEach(() => {
          session.licenceRef = '01/123'
        })

        it('returns the licence number', () => {
          const result = LicenceNumberPresenter(session)

          expect(result.licenceRef).toEqual('01/123')
        })
      })

      describe('when a licence number has not been entered', () => {
        it('returns null', () => {
          const result = LicenceNumberPresenter(session)

          expect(result.licenceRef).toBeNull()
        })
      })
    })

    describe('the "backLink" property', () => {
      describe('when the check page has been visited', () => {
        beforeEach(() => {
          session.checkPageVisited = true
        })

        it('returns a link to the "check" page', () => {
          const result = LicenceNumberPresenter(session)

          expect(result.backLink).toEqual({
            href: `/ext/licences/add/${sessionId}/check`,
            text: 'Back'
          })
        })
      })

      describe('when the check page has not been visited', () => {
        it('returns a link to the "licences" page', () => {
          const result = LicenceNumberPresenter(session)

          expect(result.backLink).toEqual({
            href: '/licences',
            text: 'Back'
          })
        })
      })
    })
  })
})
