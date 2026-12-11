// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserVerificationsDal from '../../../../src/dal/licences/register/fetch-user-verifications.dal.js'

// Thing under test
import FetchUserVerificationService from '../../../../src/services/licences/register/fetch-user-verification.service.js'

describe('Licences - Register - Fetch User Verification Service', () => {
  let fetchUserVerificationsStub
  let licenceEntityId
  let user
  let userId
  let userVerifications

  beforeEach(() => {
    licenceEntityId = generateUUID()
    userId = generateUUID()

    user = { id: userId, licenceEntityId }

    fetchUserVerificationsStub = vi.spyOn(FetchUserVerificationsDal, 'default')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    beforeEach(() => {
      userVerifications = [{ companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId, userId }]

      fetchUserVerificationsStub.mockResolvedValue(userVerifications)
    })

    it('fetches the user verifications for the security code', async () => {
      await FetchUserVerificationService(user, 'aB3xK')

      expect(fetchUserVerificationsStub).toHaveBeenCalledWith('aB3xK')
    })
  })

  describe('when there is a user verification with the user ID', () => {
    beforeEach(() => {
      userVerifications = [
        { companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId: generateUUID(), userId }
      ]

      fetchUserVerificationsStub.mockResolvedValue(userVerifications)
    })

    it('returns the user verification', async () => {
      const result = await FetchUserVerificationService(user, 'aB3xK')

      expect(result).toEqual(userVerifications[0])
    })
  })

  describe('when there is a legacy user verification for the user licence entity', () => {
    beforeEach(() => {
      userVerifications = [{ companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId, userId: null }]

      fetchUserVerificationsStub.mockResolvedValue(userVerifications)
    })

    it('returns the user verification', async () => {
      const result = await FetchUserVerificationService(user, 'aB3xK')

      expect(result).toEqual(userVerifications[0])
    })
  })

  describe('when there is a user verification with the user ID and a legacy one for the user', () => {
    beforeEach(() => {
      userVerifications = [
        { companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId, userId },
        { companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId, userId: null }
      ]

      fetchUserVerificationsStub.mockResolvedValue(userVerifications)
    })

    it('returns the user verification with the user ID', async () => {
      const result = await FetchUserVerificationService(user, 'aB3xK')

      expect(result).toEqual(userVerifications[0])
    })
  })

  describe('when the user verifications belong to other users', () => {
    beforeEach(() => {
      userVerifications = [
        { companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId, userId: generateUUID() },
        { companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId: generateUUID(), userId: null }
      ]

      fetchUserVerificationsStub.mockResolvedValue(userVerifications)
    })

    it('returns undefined', async () => {
      const result = await FetchUserVerificationService(user, 'aB3xK')

      expect(result).toBeUndefined()
    })
  })

  describe('when there are no user verifications for the security code', () => {
    beforeEach(() => {
      fetchUserVerificationsStub.mockResolvedValue([])
    })

    it('returns undefined', async () => {
      const result = await FetchUserVerificationService(user, 'aB3xK')

      expect(result).toBeUndefined()
    })
  })
})
