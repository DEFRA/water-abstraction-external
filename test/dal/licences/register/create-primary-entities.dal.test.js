// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceEntityModel from 'water-abstraction-engine/models/licence-entity.model.js'
import LicenceEntityRoleModel from 'water-abstraction-engine/models/licence-entity-role.model.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchPrimaryLicenceHolderDal from '../../../../src/dal/licences/register/fetch-primary-licence-holder.dal.js'

// Thing under test
import CreatePrimaryEntitiesDal from '../../../../src/dal/licences/register/create-primary-entities.dal.js'

describe('Licences - Register - Create Primary Entities DAL', () => {
  let fetchPrimaryLicenceHolderStub
  let licenceEntityId
  let licenceHolder
  let userVerification

  beforeEach(() => {
    licenceEntityId = generateUUID()

    userVerification = { id: generateUUID(), licenceEntityId }

    licenceHolder = { companyId: generateUUID(), name: 'Licence Holder Ltd' }

    fetchPrimaryLicenceHolderStub = vi.spyOn(FetchPrimaryLicenceHolderDal, 'default').mockResolvedValue(licenceHolder)
  })

  afterEach(async () => {
    vi.restoreAllMocks()

    await LicenceEntityRoleModel.query().delete().where('licenceEntityId', licenceEntityId)
    await LicenceEntityModel.query().delete().where('companyId', licenceHolder.companyId)
  })

  describe('when called', () => {
    it('fetches the primary licence holder for the user verification', async () => {
      await CreatePrimaryEntitiesDal(userVerification)

      expect(fetchPrimaryLicenceHolderStub).toHaveBeenCalledWith(userVerification.id)
    })

    it('creates a company licence entity for the licence holder', async () => {
      await CreatePrimaryEntitiesDal(userVerification)

      const result = await LicenceEntityModel.query().where('companyId', licenceHolder.companyId)

      expect(result).toEqual([
        expect.objectContaining({
          companyId: licenceHolder.companyId,
          name: 'Licence Holder Ltd',
          type: 'company'
        })
      ])
    })

    it('returns the ID of the new company licence entity created', async () => {
      const companyEntityId = await CreatePrimaryEntitiesDal(userVerification)

      const newCompanyEntity = await LicenceEntityModel.query().findOne('companyId', licenceHolder.companyId)

      expect(companyEntityId).toEqual(newCompanyEntity.id)
    })

    it('links the user to the company licence entity with the "primary_user" role', async () => {
      const companyEntityId = await CreatePrimaryEntitiesDal(userVerification)

      const result = await LicenceEntityRoleModel.query().where('licenceEntityId', licenceEntityId)

      expect(result).toEqual([expect.objectContaining({ companyEntityId, role: 'primary_user' })])
    })
  })

  describe('when the primary user role cannot be created', () => {
    beforeEach(() => {
      vi.spyOn(LicenceEntityRoleModel, 'query').mockImplementation(() => {
        throw new Error('Role insert failed')
      })
    })

    it('rolls back the company licence entity and throws', async () => {
      await expect(CreatePrimaryEntitiesDal(userVerification)).rejects.toThrow('Role insert failed')

      const result = await LicenceEntityModel.query().where('companyId', licenceHolder.companyId)

      expect(result).toEqual([])
    })
  })
})
