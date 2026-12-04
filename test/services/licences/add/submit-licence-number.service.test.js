// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceModel from 'water-abstraction-engine/models/licence.model.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { yesterday } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as FetchLicenceDal from '../../../../src/dal/licences/add/fetch-licence.dal.js'

// Thing under test
import SubmitLicenceNumberService from '../../../../src/services/licences/add/submit-licence-number.service.js'

describe('Licences - Add - Submit Licence Number Service', () => {
  let fetchLicenceStub
  let licence
  let licenceId
  let payload
  let session
  let sessionData

  beforeEach(() => {
    licenceId = generateUUID()

    licence = LicenceModel.fromJson({
      expiredDate: null,
      id: licenceId,
      lapsedDate: null,
      licenceRef: '01/123',
      revokedDate: null
    })

    payload = { licenceRef: ' 01/123 ' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    fetchLicenceStub = vi.spyOn(FetchLicenceDal, 'default').mockResolvedValue(licence)
    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('fetches the licence using the trimmed licence number', async () => {
      await SubmitLicenceNumberService(session.id, payload)

      expect(fetchLicenceStub).toHaveBeenCalledWith('01/123')
    })

    it('saves the licence to the session', async () => {
      await SubmitLicenceNumberService(session.id, payload)

      expect(session.licenceId).toEqual(licenceId)
      expect(session.licenceRef).toEqual('01/123')
      expect(session.$update).toHaveBeenCalled()
    })

    describe('and the check page has not been visited', () => {
      it('returns the redirect URL for the "fao" page', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/fao` })
      })
    })

    describe('and the check page has been visited', () => {
      beforeEach(() => {
        session = SessionModelStub({ checkPageVisited: true })

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('returns the redirect URL for the "check" page', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
      })
    })
  })

  describe('when validation fails', () => {
    describe('because no licence number was entered', () => {
      beforeEach(() => {
        payload = {}
      })

      it('does not fetch the licence', async () => {
        await SubmitLicenceNumberService(session.id, payload)

        expect(fetchLicenceStub).not.toHaveBeenCalled()
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({
          backLink: {
            href: '/licences',
            text: 'Back'
          },
          error: {
            errorList: [{ href: '#licenceRef', text: 'Enter a licence number' }],
            licenceRef: { text: 'Enter a licence number' }
          },
          licenceRef: null,
          pageTitle: 'Add a licence'
        })
      })
    })

    describe('because more than one licence number was entered', () => {
      beforeEach(() => {
        payload = { licenceRef: '01/123, 01/456' }

        fetchLicenceStub.mockResolvedValue(undefined)
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({
          backLink: {
            href: '/licences',
            text: 'Back'
          },
          error: {
            errorList: [{ href: '#licenceRef', text: 'Enter one licence number' }],
            licenceRef: { text: 'Enter one licence number' }
          },
          licenceRef: '01/123, 01/456',
          pageTitle: 'Add a licence'
        })
      })
    })

    describe('because the licence was not found', () => {
      beforeEach(() => {
        fetchLicenceStub.mockResolvedValue(undefined)
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({
          backLink: {
            href: '/licences',
            text: 'Back'
          },
          error: {
            errorList: [{ href: '#licenceRef', text: 'Licence could not be found' }],
            licenceRef: { text: 'Licence could not be found' }
          },
          licenceRef: ' 01/123 ',
          pageTitle: 'Add a licence'
        })
      })
    })

    describe('because the licence has ended', () => {
      beforeEach(() => {
        licence.expiredDate = yesterday()
      })

      it('does not save the session', async () => {
        await SubmitLicenceNumberService(session.id, payload)

        expect(session.$update).not.toHaveBeenCalled()
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({
          backLink: {
            href: '/licences',
            text: 'Back'
          },
          error: {
            errorList: [{ href: '#licenceRef', text: 'The licence has ended' }],
            licenceRef: { text: 'The licence has ended' }
          },
          licenceRef: ' 01/123 ',
          pageTitle: 'Add a licence'
        })
      })
    })
  })
})
