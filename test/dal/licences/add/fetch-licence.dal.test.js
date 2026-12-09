// Test framework
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import CompanyHelper from 'water-abstraction-engine/test/helpers/company.helper.js'
import LicenceDocumentHeaderHelper from 'water-abstraction-engine/test/helpers/licence-document-header.helper.js'
import LicenceEntityHelper from 'water-abstraction-engine/test/helpers/licence-entity.helper.js'
import LicenceEntityRoleHelper from 'water-abstraction-engine/test/helpers/licence-entity-role.helper.js'
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import LicenceVersionHelper from 'water-abstraction-engine/test/helpers/licence-version.helper.js'
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import { generateLicenceRef } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchLicenceDal from '../../../../src/dal/licences/add/fetch-licence.dal.js'

describe('Licences - Add - Fetch Licence DAL', () => {
  let address
  let company
  let companyEntity
  let licence
  let licenceDocumentHeader
  let licenceVersion

  beforeAll(async () => {
    licence = await LicenceHelper.add({
      expiredDate: new Date('2020-01-01'),
      lapsedDate: new Date('2020-01-02'),
      revokedDate: new Date('2020-01-03')
    })

    companyEntity = await LicenceEntityHelper.add()

    licenceDocumentHeader = await LicenceDocumentHeaderHelper.add({
      companyEntityId: companyEntity.id,
      licenceRef: licence.licenceRef
    })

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
    await companyEntity.$query().delete()
    await licence.$query().delete()
  })

  describe('when the licence exists', () => {
    it('returns the licence with the data needed to determine if it has ended, its licence holder, address and primary user', async () => {
      const result = await FetchLicenceDal(licence.licenceRef)

      expect(result).toEqual({
        expiredDate: licence.expiredDate,
        id: licence.id,
        lapsedDate: licence.lapsedDate,
        licenceDocumentHeader: {
          id: licenceDocumentHeader.id,
          licenceEntityRoles: []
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

  describe('when the licence has a primary user', () => {
    let licenceEntityRole
    let user
    let userEntity

    beforeAll(async () => {
      userEntity = await LicenceEntityHelper.add()

      licenceEntityRole = await LicenceEntityRoleHelper.add({
        companyEntityId: companyEntity.id,
        licenceEntityId: userEntity.id,
        role: 'primary_user'
      })

      user = await UserHelper.add({ licenceEntityId: userEntity.id, username: 'primary.user@example.com' })
    })

    afterAll(async () => {
      await user.$query().delete()
      await licenceEntityRole.$query().delete()
      await userEntity.$query().delete()
    })

    it('returns the primary user', async () => {
      const result = await FetchLicenceDal(licence.licenceRef)

      expect(result.$primaryUser()).toEqual({
        id: user.id,
        userId: user.userId,
        username: 'primary.user@example.com'
      })
    })
  })

  describe('when the licence does not exist', () => {
    it('returns undefined', async () => {
      const result = await FetchLicenceDal(generateLicenceRef())

      expect(result).toBeUndefined()
    })
  })
})
