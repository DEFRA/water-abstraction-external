// Test framework
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateExternalEmailAddress, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import UpdateResetGuidDal from '../../../src/dal/users/update-reset-guid.dal.js'

describe('Users - Update Reset Guid DAL', () => {
  let user

  beforeAll(async () => {
    user = await UserHelper.add({ application: 'water_vml', username: generateExternalEmailAddress() })
  })

  describe('when called', () => {
    it('sets a new reset GUID on the user and returns it', async () => {
      const result = await UpdateResetGuidDal(user.id)

      const updatedUser = await UserModel.query().findById(user.id)

      expect(result).toEqual(expect.any(String))
      expect(result).not.toEqual(user.resetGuid)
      expect(updatedUser.resetGuid).toEqual(result)
    })
  })

  describe('when the user already has a reset GUID created date', () => {
    const date = new Date('2026-11-30T10:00:00.000Z')

    let userWithOldGuid

    beforeEach(async () => {
      userWithOldGuid = await UserHelper.add({
        application: 'water_vml',
        resetGuid: generateUUID(),
        resetGuidCreatedAt: new Date('2026-11-01T10:00:00.000Z'),
        username: generateExternalEmailAddress()
      })

      vi.useFakeTimers({ now: date, toFake: ['Date'] })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('sets the reset GUID created date to now', async () => {
      await UpdateResetGuidDal(userWithOldGuid.id)

      const updatedUser = await UserModel.query().findById(userWithOldGuid.id)

      expect(updatedUser.resetGuidCreatedAt).toEqual(date)
    })
  })
})
