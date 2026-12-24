// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import LicenceModel from 'water-abstraction-engine/models/licence.model.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as FetchLicenceDal from '../../../../src/dal/licences/add/fetch-licence.dal.js'
import * as LicenceNumberValidator from '../../../../src/validators/licences/add/licence-number.validator.js'

// Thing under test
import SubmitLicenceNumberService from '../../../../src/services/licences/add/submit-licence-number.service.js'

describe('Licences - Add - Submit Licence Number Service', () => {
  let address
  let auth
  let fetchLicenceStub
  let licence
  let licenceDocumentHeaderId
  let licenceId
  let licenceNumberValidatorSpy
  let payload
  let session
  let sessionData
  let userId
  let yarStub

  beforeEach(() => {
    licenceDocumentHeaderId = generateUUID()
    licenceId = generateUUID()
    userId = generateUUID()

    auth = { credentials: { user: { id: userId } } }

    address = AddressHelper.defaults()

    licence = LicenceModel.fromJson({
      expiredDate: null,
      id: licenceId,
      lapsedDate: null,
      licenceDocumentHeader: { id: licenceDocumentHeaderId },
      licenceRef: '01/123',
      licenceVersions: [{ address, company: { name: 'Example Trading Ltd' } }],
      revokedDate: null
    })

    payload = { licenceRef: '01/123' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    fetchLicenceStub = vi.spyOn(FetchLicenceDal, 'default').mockResolvedValue(licence)
    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    licenceNumberValidatorSpy = vi.spyOn(LicenceNumberValidator, 'default')

    yarStub = YarStub()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('fetches the licence using the licence number', async () => {
      await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

      expect(fetchLicenceStub).toHaveBeenCalledWith('01/123')
    })

    it('validates the licence number for the user', async () => {
      await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

      expect(licenceNumberValidatorSpy).toHaveBeenCalledWith(payload, licence, userId)
    })

    it('saves the licence to the session', async () => {
      await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

      expect(session.address).toEqual(address)
      expect(session.licenceDocumentHeaderId).toEqual(licenceDocumentHeaderId)
      expect(session.licenceHolder).toEqual('Example Trading Ltd')
      expect(session.licenceId).toEqual(licenceId)
      expect(session.licenceRef).toEqual('01/123')
      expect(session.$update).toHaveBeenCalled()
    })

    describe('and the check page', () => {
      describe('has not been visited', () => {
        beforeEach(() => {
          session.licenceRef = '01/321'
        })

        it('does not set a notification', async () => {
          await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

          expect(yarStub.flash).not.toHaveBeenCalled()
        })

        it('returns the redirect URL for the "fao" page', async () => {
          const result = await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

          expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/fao` })
        })
      })

      describe('has been visited', () => {
        beforeEach(() => {
          session.checkPageVisited = true
          session.licenceRef = '01/123'
        })

        it('returns the redirect URL for the "check" page', async () => {
          const result = await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

          expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
        })

        describe('and the "session" and "payload" value', () => {
          describe('match', () => {
            it('does not set a notification', async () => {
              await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

              expect(yarStub.flash).not.toHaveBeenCalled()
            })
          })

          describe('do not match', () => {
            beforeEach(() => {
              session.licenceRef = '01/321'
            })

            it('sets a notification', async () => {
              await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

              const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

              expect(flashType).toEqual('notification')
              expect(bannerMessage).toEqual({ text: 'Licence number updated', titleText: 'Updated' })
            })
          })
        })
      })
    })
  })

  describe('when validation fails', () => {
    describe('because no licence number was entered', () => {
      beforeEach(() => {
        payload = {}
      })

      it('does not fetch the licence', async () => {
        await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

        expect(fetchLicenceStub).not.toHaveBeenCalled()
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

        expect(result).toEqual({
          activeNavBar: 'manage-access',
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

    describe('because the licence was not found', () => {
      beforeEach(() => {
        fetchLicenceStub.mockResolvedValue(undefined)
      })

      it('fetches the licence using the licence number', async () => {
        await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

        expect(fetchLicenceStub).toHaveBeenCalledWith('01/123')
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload, auth, yarStub)

        expect(result).toEqual({
          activeNavBar: 'manage-access',
          backLink: {
            href: '/licences',
            text: 'Back'
          },
          error: {
            errorList: [{ href: '#licenceRef', text: 'Licence could not be found' }],
            licenceRef: { text: 'Licence could not be found' }
          },
          licenceRef: '01/123',
          pageTitle: 'Add a licence'
        })
      })
    })
  })
})
