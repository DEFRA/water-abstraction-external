// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateExternalEmailAddress, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import LockUserDal from '../../../src/dal/users/lock-user.dal.js'

describe('Users - Lock User DAL', () => {
  const date = new Date('2026-12-22T10:00:00.000Z')

  let otherUser
  let user

  beforeAll(async () => {
    user = await UserHelper.add({
      application: 'water_vml',
      badLogins: 10,
      resetGuid: generateUUID(),
      resetGuidCreatedAt: new Date('2026-11-01T10:00:00.000Z'),
      username: generateExternalEmailAddress()
    })

    otherUser = await UserHelper.add({ application: 'water_vml', username: generateExternalEmailAddress() })
  })

  beforeEach(() => {
    vi.useFakeTimers({ now: date, toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  afterAll(async () => {
    await user.$query().delete()
    await otherUser.$query().delete()
  })

  describe('when called', () => {
    it('voids the password for the user, sets a new reset GUID and returns it', async () => {
      const result = await LockUserDal(user.id)

      const updatedUser = await UserModel.query().findById(user.id)

      expect(updatedUser).toEqual({
        ...user,
        password: 'VOID',
        resetGuid: result,
        resetGuidCreatedAt: date,
        updatedAt: date
      })
      expect(result).not.toEqual(user.resetGuid)
    })

    it('does not update other users', async () => {
      const unchangedUser = await UserModel.query().findById(otherUser.id)

      expect(unchangedUser).toEqual(otherUser)
    })
  })
})
