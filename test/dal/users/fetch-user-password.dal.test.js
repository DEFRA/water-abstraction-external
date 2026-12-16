// Test framework
import { beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import { generateExternalEmailAddress, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchUserPasswordDal from '../../../src/dal/users/fetch-user-password.dal.js'

describe('Users - Fetch User Password DAL', () => {
  let user

  beforeAll(async () => {
    user = await UserHelper.add({ application: 'water_vml', username: generateExternalEmailAddress() })
  })

  describe('when an external user exists with the ID', () => {
    it('returns the user with their hashed password', async () => {
      const result = await FetchUserPasswordDal(user.id)

      expect(result.id).toEqual(user.id)
      expect(result.password).toEqual(user.password)
    })
  })

  describe('when only an internal user exists with the ID', () => {
    let internalUser

    beforeAll(async () => {
      internalUser = await UserHelper.add({ application: 'water_admin', username: generateExternalEmailAddress() })
    })

    it('returns undefined', async () => {
      const result = await FetchUserPasswordDal(internalUser.id)

      expect(result).toBeUndefined()
    })
  })

  describe('when no user exists with the ID', () => {
    it('returns undefined', async () => {
      const result = await FetchUserPasswordDal(generateUUID())

      expect(result).toBeUndefined()
    })
  })
})
