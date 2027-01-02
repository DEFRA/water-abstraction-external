// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import LicenceEntityHelper from 'water-abstraction-engine/test/helpers/licence-entity.helper.js'
import LicenceEntityRoleHelper from 'water-abstraction-engine/test/helpers/licence-entity-role.helper.js'
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import DeterminePrimaryCompanyEntityDal from '../../../../src/dal/licences/register/determine-primary-company-entity.dal.js'

describe('Licences - Register - Determine Primary Company Entity DAL', () => {
  let licenceEntities
  let licenceEntityRoles
  let noPrimaryRoleUser
  let primaryCompanyEntityId
  let user
  let users

  beforeEach(async () => {
    primaryCompanyEntityId = generateUUID()

    const userLicenceEntity = await LicenceEntityHelper.add()
    const otherLicenceEntity = await LicenceEntityHelper.add()
    const noPrimaryRoleLicenceEntity = await LicenceEntityHelper.add()

    licenceEntities = [userLicenceEntity, otherLicenceEntity, noPrimaryRoleLicenceEntity]

    user = await UserHelper.add({ licenceEntityId: userLicenceEntity.id })
    const otherUser = await UserHelper.add({ licenceEntityId: otherLicenceEntity.id })

    noPrimaryRoleUser = await UserHelper.add({ licenceEntityId: noPrimaryRoleLicenceEntity.id })

    users = [user, otherUser, noPrimaryRoleUser]

    licenceEntityRoles = [
      // The user's primary role, which is the one we expect to get back
      await LicenceEntityRoleHelper.add({
        companyEntityId: primaryCompanyEntityId,
        licenceEntityId: userLicenceEntity.id,
        role: 'primary_user'
      }),
      // The user has access to another company but not as the primary user
      await LicenceEntityRoleHelper.add({ licenceEntityId: userLicenceEntity.id, role: 'user' }),
      // Another user is the primary user for a different company
      await LicenceEntityRoleHelper.add({ licenceEntityId: otherLicenceEntity.id, role: 'primary_user' }),
      // This user only has access to a company as a non-primary user
      await LicenceEntityRoleHelper.add({ licenceEntityId: noPrimaryRoleLicenceEntity.id, role: 'user' })
    ]
  })

  afterEach(async () => {
    for (const licenceEntityRole of licenceEntityRoles) {
      await licenceEntityRole.$query().delete()
    }

    for (const userToDelete of users) {
      await userToDelete.$query().delete()
    }

    for (const licenceEntity of licenceEntities) {
      await licenceEntity.$query().delete()
    }
  })

  describe('when the user has a primary user role', () => {
    it('returns the company entity ID of that role', async () => {
      const result = await DeterminePrimaryCompanyEntityDal(user.id)

      expect(result).toEqual(primaryCompanyEntityId)
    })
  })

  describe('when the user has no primary user role', () => {
    it('returns undefined', async () => {
      const result = await DeterminePrimaryCompanyEntityDal(noPrimaryRoleUser.id)

      expect(result).toBeUndefined()
    })
  })

  describe('when the user does not exist', () => {
    it('returns undefined', async () => {
      const result = await DeterminePrimaryCompanyEntityDal(generateUUID())

      expect(result).toBeUndefined()
    })
  })
})
