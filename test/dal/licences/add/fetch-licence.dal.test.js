// Test framework
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import CompanyHelper from 'water-abstraction-engine/test/helpers/company.helper.js'
import LicenceDocumentHeaderHelper from 'water-abstraction-engine/test/helpers/licence-document-header.helper.js'
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import LicenceVersionHelper from 'water-abstraction-engine/test/helpers/licence-version.helper.js'
import UserVerificationDocumentHelper from 'water-abstraction-engine/test/helpers/user-verification-document.helper.js'
import UserVerificationHelper from 'water-abstraction-engine/test/helpers/user-verification.helper.js'
import { generateLicenceRef } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchLicenceDal from '../../../../src/dal/licences/add/fetch-licence.dal.js'

describe('Licences - Add - Fetch Licence DAL', () => {
  let address
  let company
  let licence
  let licenceDocumentHeader
  let licenceVersion

  beforeAll(async () => {
    licence = await LicenceHelper.add({
      expiredDate: new Date('2020-01-01'),
      lapsedDate: new Date('2020-01-02'),
      revokedDate: new Date('2020-01-03')
    })

    licenceDocumentHeader = await LicenceDocumentHeaderHelper.add({ licenceRef: licence.licenceRef })

    address = await AddressHelper.add()
    company = await CompanyHelper.add()

    licenceVersion = await LicenceVersionHelper.add({
      addressId: address.id,
      companyId: company.id,
      licenceId: licence.id
    })
  })

  afterAll(async () => {
    await licenceVersion.$query().delete()
    await address.$query().delete()
    await company.$query().delete()
    await licenceDocumentHeader.$query().delete()
    await licence.$query().delete()
  })

  describe('when the licence exists', () => {
    it('returns the licence with the data needed to determine if it has ended, its licence holder, address and licence document header', async () => {
      const result = await FetchLicenceDal(licence.licenceRef)

      expect(result).toEqual({
        expiredDate: licence.expiredDate,
        id: licence.id,
        lapsedDate: licence.lapsedDate,
        licenceDocumentHeader: {
          companyEntityId: null,
          id: licenceDocumentHeader.id,
          registeredUserId: null
        },
        licenceRef: licence.licenceRef,
        licenceVersions: [
          {
            address: {
              address1: 'ENVIRONMENT AGENCY',
              address2: 'HORIZON HOUSE',
              address3: 'DEANERY ROAD',
              address4: 'BRISTOL',
              address5: null,
              address6: null,
              country: 'United Kingdom',
              id: address.id,
              postcode: 'BS1 5AH'
            },
            company: {
              id: company.id,
              name: 'Example Trading Ltd',
              type: 'organisation'
            },
            id: licenceVersion.id,
            issueDate: null,
            licenceId: licence.id,
            startDate: new Date('2022-01-01'),
            status: 'current'
          }
        ],
        revokedDate: licence.revokedDate
      })
    })
  })

  describe('when the licence has been registered', () => {
    let unverifiedUserVerification
    let unverifiedUserVerificationDocument
    let verifiedUserVerification
    let verifiedUserVerificationDocument

    beforeAll(async () => {
      verifiedUserVerification = await UserVerificationHelper.add({ verifiedAt: new Date('2026-12-01') })
      verifiedUserVerificationDocument = await UserVerificationDocumentHelper.add({
        licenceDocumentHeaderId: licenceDocumentHeader.id,
        userVerificationId: verifiedUserVerification.id
      })

      unverifiedUserVerification = await UserVerificationHelper.add()
      unverifiedUserVerificationDocument = await UserVerificationDocumentHelper.add({
        licenceDocumentHeaderId: licenceDocumentHeader.id,
        userVerificationId: unverifiedUserVerification.id
      })
    })

    afterAll(async () => {
      await unverifiedUserVerificationDocument.$query().delete()
      await unverifiedUserVerification.$query().delete()
      await verifiedUserVerificationDocument.$query().delete()
      await verifiedUserVerification.$query().delete()
    })

    it('returns the ID of the user whose verification was verified as the registered user', async () => {
      const result = await FetchLicenceDal(licence.licenceRef)

      expect(result.licenceDocumentHeader.registeredUserId).toEqual(verifiedUserVerification.userId)
    })
  })

  describe('when the licence does not exist', () => {
    it('returns undefined', async () => {
      const result = await FetchLicenceDal(generateLicenceRef())

      expect(result).toBeUndefined()
    })
  })
})
