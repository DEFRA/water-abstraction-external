// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewFaoService from '../../../../src/services/licences/add/view-fao.service.js'

describe('Licences - Add - View Fao Service', () => {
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
      const result = await ViewFaoService(session.id)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        backLink: {
          href: `/ext/licences/add/${session.id}/licence-number`,
          text: 'Back'
        },
        fao: null,
        pageTitle: "Tell us if you want the security code marked for someone's attention"
      })
    })
  })
})
