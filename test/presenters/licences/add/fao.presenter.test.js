// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FaoPresenter from '../../../../src/presenters/licences/add/fao.presenter.js'

describe('Licences - Add - Fao Presenter', () => {
  let session
  let sessionId

  beforeEach(() => {
    sessionId = generateUUID()

    session = { id: sessionId }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = FaoPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: `/ext/licences/add/${sessionId}/licence-number`,
          text: 'Back'
        },
        fao: null,
        pageTitle: 'Tell us if you want the security code marked for someone’s attention'
      })
    })

    describe('the "fao" property', () => {
      describe('when a name or department has been entered', () => {
        beforeEach(() => {
          session.fao = 'Accounts'
        })

        it('returns the name or department', () => {
          const result = FaoPresenter(session)

          expect(result.fao).toEqual('Accounts')
        })
      })

      describe('when a name or department has not been entered', () => {
        it('returns null', () => {
          const result = FaoPresenter(session)

          expect(result.fao).toBeNull()
        })
      })
    })

    describe('the "backLink" property', () => {
      describe('when the check page has been visited', () => {
        beforeEach(() => {
          session.checkPageVisited = true
        })

        it('returns a link to the "check" page', () => {
          const result = FaoPresenter(session)

          expect(result.backLink).toEqual({
            href: `/ext/licences/add/${sessionId}/check`,
            text: 'Back'
          })
        })
      })

      describe('when the check page has not been visited', () => {
        it('returns a link to the "licence-number" page', () => {
          const result = FaoPresenter(session)

          expect(result.backLink).toEqual({
            href: `/ext/licences/add/${sessionId}/licence-number`,
            text: 'Back'
          })
        })
      })
    })
  })
})
