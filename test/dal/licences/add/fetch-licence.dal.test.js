// Test framework
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import { generateLicenceRef } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchLicenceDal from '../../../../src/dal/licences/add/fetch-licence.dal.js'

describe('Licences - Add - Fetch Licence DAL', () => {
  let licence

  beforeAll(async () => {
    licence = await LicenceHelper.add({
      expiredDate: new Date('2020-01-01'),
      lapsedDate: new Date('2020-01-02'),
      revokedDate: new Date('2020-01-03')
    })
  })

  afterAll(async () => {
    await licence.$query().delete()
  })

  describe('when the licence exists', () => {
    it('returns the licence with the data needed to determine if it has ended', async () => {
      const result = await FetchLicenceDal(licence.licenceRef)

      expect(result).toEqual({
        expiredDate: licence.expiredDate,
        id: licence.id,
        lapsedDate: licence.lapsedDate,
        licenceRef: licence.licenceRef,
        revokedDate: licence.revokedDate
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
