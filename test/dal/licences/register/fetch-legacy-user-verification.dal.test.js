// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import LicenceEntityRoleHelper from 'water-abstraction-engine/test/helpers/licence-entity-role.helper.js'
import UserVerificationHelper from 'water-abstraction-engine/test/helpers/user-verification.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchLegacyUserVerificationDal from '../../../../src/dal/licences/register/fetch-legacy-user-verification.dal.js'

describe('Licences - Register - Fetch Legacy User Verification DAL', () => {
  let companyEntityId
  let licenceEntityId
  let licenceEntityRole
  let role
  let userVerification
  let verificationData

  beforeEach(() => {
    companyEntityId = generateUUID()
    licenceEntityId = generateUUID()
    role = 'primary_user'

    verificationData = {
      companyEntityId,
      licenceEntityId,
      userId: null,
      verificationCode: 'AB3cd',
      verificationMethod: 'post',
      verifiedAt: null
    }
  })

  afterEach(async () => {
    await userVerification.$query().delete()
    await licenceEntityRole.$query().delete()
  })

  describe('when there is a matching legacy user verification', () => {
    beforeEach(async () => {
      licenceEntityRole = await LicenceEntityRoleHelper.add({ companyEntityId, licenceEntityId, role })
      userVerification = await UserVerificationHelper.add(verificationData)
    })

    it('returns the user verification', async () => {
      const result = await FetchLegacyUserVerificationDal(licenceEntityId, 'AB3cd')

      expect(result).toEqual({
        companyEntityId,
        id: userVerification.id
      })
    })
  })

  describe('when the security code does not match', () => {
    beforeEach(async () => {
      licenceEntityRole = await LicenceEntityRoleHelper.add({ companyEntityId, licenceEntityId, role })
      userVerification = await UserVerificationHelper.add(verificationData)
    })

    it('returns undefined', async () => {
      const result = await FetchLegacyUserVerificationDal(licenceEntityId, 'ab3cd')

      expect(result).toBeUndefined()
    })
  })

  describe('when the user verification belongs to another licence entity', () => {
    beforeEach(async () => {
      licenceEntityRole = await LicenceEntityRoleHelper.add({ companyEntityId, licenceEntityId, role })
      userVerification = await UserVerificationHelper.add({ ...verificationData, licenceEntityId: generateUUID() })
    })

    it('returns undefined', async () => {
      const result = await FetchLegacyUserVerificationDal(licenceEntityId, 'AB3cd')

      expect(result).toBeUndefined()
    })
  })

  describe('when the user is not the primary user of the user verification company', () => {
    beforeEach(async () => {
      licenceEntityRole = await LicenceEntityRoleHelper.add({ companyEntityId, licenceEntityId, role: 'user' })
      userVerification = await UserVerificationHelper.add(verificationData)
    })

    it('returns undefined', async () => {
      const result = await FetchLegacyUserVerificationDal(licenceEntityId, 'AB3cd')

      expect(result).toBeUndefined()
    })
  })

  describe('when the user verification has a user ID (it is not legacy)', () => {
    beforeEach(async () => {
      licenceEntityRole = await LicenceEntityRoleHelper.add({ companyEntityId, licenceEntityId, role })
      userVerification = await UserVerificationHelper.add({ ...verificationData, userId: generateUUID() })
    })

    it('returns undefined', async () => {
      const result = await FetchLegacyUserVerificationDal(licenceEntityId, 'AB3cd')

      expect(result).toBeUndefined()
    })
  })

  describe('when the user verification has already been verified', () => {
    beforeEach(async () => {
      licenceEntityRole = await LicenceEntityRoleHelper.add({ companyEntityId, licenceEntityId, role })
      userVerification = await UserVerificationHelper.add({ ...verificationData, verifiedAt: new Date() })
    })

    it('returns undefined', async () => {
      const result = await FetchLegacyUserVerificationDal(licenceEntityId, 'AB3cd')

      expect(result).toBeUndefined()
    })
  })
})
