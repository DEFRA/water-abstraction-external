// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import UserVerificationHelper from 'water-abstraction-engine/test/helpers/user-verification.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchUserVerificationsDal from '../../../../src/dal/licences/register/fetch-user-verifications.dal.js'

describe('Licences - Register - Fetch User Verifications DAL', () => {
  let companyEntityId
  let licenceEntityId
  let userId
  let userVerifications
  let verificationCode
  let verificationData

  beforeEach(() => {
    companyEntityId = generateUUID()
    licenceEntityId = generateUUID()
    userId = generateUUID()

    // Security codes are not unique, so we use one no other test will create
    verificationCode = generateUUID().slice(0, 5)

    verificationData = {
      companyEntityId,
      licenceEntityId,
      userId: null,
      verificationCode,
      verifiedAt: null
    }

    userVerifications = []
  })

  afterEach(async () => {
    for (const userVerification of userVerifications) {
      await userVerification.$query().delete()
    }
  })

  describe('when there are matching user verifications', () => {
    beforeEach(async () => {
      userVerifications.push(await UserVerificationHelper.add(verificationData))
      userVerifications.push(await UserVerificationHelper.add({ ...verificationData, userId }))
    })

    it('returns them, with those that have a user ID first', async () => {
      const result = await FetchUserVerificationsDal(verificationCode)

      expect(result).toEqual([
        { companyEntityId, id: userVerifications[1].id, licenceEntityId, userId },
        { companyEntityId, id: userVerifications[0].id, licenceEntityId, userId: null }
      ])
    })
  })

  describe('when the security code does not match', () => {
    beforeEach(async () => {
      userVerifications.push(await UserVerificationHelper.add(verificationData))
    })

    it('returns no user verifications', async () => {
      const result = await FetchUserVerificationsDal(generateUUID().slice(0, 5))

      expect(result).toEqual([])
    })
  })

  describe('when the user verification has already been verified', () => {
    beforeEach(async () => {
      userVerifications.push(await UserVerificationHelper.add({ ...verificationData, verifiedAt: new Date() }))
    })

    it('returns no user verifications', async () => {
      const result = await FetchUserVerificationsDal(verificationCode)

      expect(result).toEqual([])
    })
  })
})
