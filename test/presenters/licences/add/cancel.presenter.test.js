// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import CancelPresenter from '../../../../src/presenters/licences/add/cancel.presenter.js'

describe('Licences - Add - Cancel Presenter', () => {
  let session
  let sessionId

  beforeEach(() => {
    sessionId = generateUUID()

    session = { id: sessionId, licenceRef: '01/123' }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CancelPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: `/ext/licences/add/${sessionId}/check`,
          text: 'Back'
        },
        licenceRef: '01/123',
        pageTitle: 'You are about to cancel adding this licence'
      })
    })
  })
})
