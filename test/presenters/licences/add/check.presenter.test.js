// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import CheckPresenter from '../../../../src/presenters/licences/add/check.presenter.js'

describe('Licences - Add - Check Presenter', () => {
  let session
  let sessionId

  beforeEach(() => {
    sessionId = generateUUID()

    session = { fao: 'Accounts department', id: sessionId, licenceRef: '01/123' }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CheckPresenter(session)

      expect(result).toEqual({
        fao: 'Accounts department',
        licenceRef: '01/123',
        links: {
          cancel: `/ext/licences/add/${sessionId}/cancel`,
          fao: `/ext/licences/add/${sessionId}/fao`,
          licenceRef: `/ext/licences/add/${sessionId}/licence-number`
        },
        pageTitle: 'Check your answers'
      })
    })

    describe('the "fao" property', () => {
      describe('when a name or department has been entered', () => {
        it('returns the name or department', () => {
          const result = CheckPresenter(session)

          expect(result.fao).toEqual('Accounts department')
        })
      })

      describe('when a name or department has not been entered', () => {
        beforeEach(() => {
          session.fao = null
        })

        it('returns null', () => {
          const result = CheckPresenter(session)

          expect(result.fao).toBeNull()
        })
      })
    })
  })
})
