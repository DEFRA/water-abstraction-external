// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewLicenceNumberService from '../../../../src/services/licences/add/view-licence-number.service.js'

describe('Licences - Add - View Licence Number Service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewLicenceNumberService(session.id)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        backLink: {
          href: '/licences',
          text: 'Back'
        },
        licenceRef: null,
        pageTitle: 'Add a licence'
      })
    })
  })
})
