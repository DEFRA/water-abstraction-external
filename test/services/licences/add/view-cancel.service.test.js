// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewCancelService from '../../../../src/services/licences/add/view-cancel.service.js'

describe('Licences - Add - View Cancel Service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = { licenceRef: '01/123' }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewCancelService(session.id)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        backLink: {
          href: `/ext/licences/add/${session.id}/check`,
          text: 'Back'
        },
        licenceRef: '01/123',
        pageTitle: 'You are about to cancel adding this licence'
      })
    })
  })
})
