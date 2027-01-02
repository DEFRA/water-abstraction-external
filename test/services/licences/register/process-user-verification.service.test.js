// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CreatePrimaryEntitiesDal from '../../../../src/dal/licences/register/create-primary-entities.dal.js'
import * as DeterminePrimaryCompanyEntityDal from '../../../../src/dal/licences/register/determine-primary-company-entity.dal.js'
import * as RegisterVerifiedLicencesDal from '../../../../src/dal/licences/register/register-verified-licences.dal.js'

// Thing under test
import ProcessUserVerificationService from '../../../../src/services/licences/register/process-user-verification.service.js'

describe('Licences - Register - Process User Verification Service', () => {
  let createPrimaryEntitiesStub
  let determinePrimaryCompanyEntityStub
  let newCompanyEntityId
  let primaryCompanyEntityId
  let registerVerifiedLicencesStub
  let userId
  let userVerification

  beforeEach(() => {
    newCompanyEntityId = generateUUID()
    primaryCompanyEntityId = generateUUID()
    userId = generateUUID()

    userVerification = { companyEntityId: null, id: generateUUID(), licenceEntityId: generateUUID() }

    createPrimaryEntitiesStub = vi.spyOn(CreatePrimaryEntitiesDal, 'default').mockResolvedValue(newCompanyEntityId)
    determinePrimaryCompanyEntityStub = vi
      .spyOn(DeterminePrimaryCompanyEntityDal, 'default')
      .mockResolvedValue(undefined)
    registerVerifiedLicencesStub = vi.spyOn(RegisterVerifiedLicencesDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when the user verification already has a company entity ID', () => {
    beforeEach(() => {
      userVerification.companyEntityId = generateUUID()
    })

    it('registers the licences to that company entity without looking for or creating another', async () => {
      await ProcessUserVerificationService(userVerification, userId)

      expect(determinePrimaryCompanyEntityStub).not.toHaveBeenCalled()
      expect(createPrimaryEntitiesStub).not.toHaveBeenCalled()

      expect(registerVerifiedLicencesStub).toHaveBeenCalledWith(userVerification.id, userVerification.companyEntityId)
    })
  })

  describe('when the user verification has no company entity ID but the user already has a primary company entity', () => {
    beforeEach(() => {
      determinePrimaryCompanyEntityStub.mockResolvedValue(primaryCompanyEntityId)
    })

    it('registers the licences to the existing primary company entity without creating another', async () => {
      await ProcessUserVerificationService(userVerification, userId)

      expect(determinePrimaryCompanyEntityStub).toHaveBeenCalledWith(userId)
      expect(createPrimaryEntitiesStub).not.toHaveBeenCalled()

      expect(registerVerifiedLicencesStub).toHaveBeenCalledWith(userVerification.id, primaryCompanyEntityId)
    })
  })

  describe('when the user verification has no company entity ID and the user has no primary company entity', () => {
    it('creates the primary entities and registers the licences to the new company entity', async () => {
      await ProcessUserVerificationService(userVerification, userId)

      expect(createPrimaryEntitiesStub).toHaveBeenCalledWith(userVerification)
      expect(determinePrimaryCompanyEntityStub).toHaveBeenCalledWith(userId)

      expect(registerVerifiedLicencesStub).toHaveBeenCalledWith(userVerification.id, newCompanyEntityId)
    })
  })
})
