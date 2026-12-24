// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewCheckService from '../../../../src/services/licences/add/view-check.service.js'

describe('Licences - Add - Check Service', () => {
  let session
  let sessionData
  let yarStub

  beforeEach(() => {
    sessionData = {
      address: AddressHelper.defaults(),
      fao: 'Accounts department',
      licenceHolder: 'Example Trading Ltd',
      licenceRef: '01/123'
    }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)

    yarStub = YarStub()
    yarStub.flash.mockReturnValue([{ text: 'Licence number updated', title: 'Updated' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewCheckService(session.id, yarStub)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        address: ['ENVIRONMENT AGENCY', 'HORIZON HOUSE', 'DEANERY ROAD', 'BRISTOL', 'BS1 5AH'],
        fao: 'Accounts department',
        licenceHolder: 'Example Trading Ltd',
        licenceRef: '01/123',
        links: {
          cancel: `/ext/licences/add/${session.id}/cancel`,
          fao: `/ext/licences/add/${session.id}/fao`,
          licenceRef: `/ext/licences/add/${session.id}/licence-number`
        },
        notification: {
          text: 'Licence number updated',
          title: 'Updated'
        },
        pageTitle: 'Check your answers'
      })
    })

    it('sets the "checkPageVisited" flag to "true"', async () => {
      await ViewCheckService(session.id, yarStub)

      expect(session.checkPageVisited).toBe(true)
      expect(session.$update).toHaveBeenCalled()
    })
  })
})
