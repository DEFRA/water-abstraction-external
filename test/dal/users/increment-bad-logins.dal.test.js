// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateExternalEmailAddress } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import IncrementBadLoginsDal from '../../../src/dal/users/increment-bad-logins.dal.js'

describe('Users - Increment Bad Logins DAL', () => {
  const date = new Date('2026-12-22T10:00:00.000Z')

  let otherUser
  let user

  beforeAll(async () => {
    user = await UserHelper.add({ application: 'water_vml', badLogins: 3, username: generateExternalEmailAddress() })

    otherUser = await UserHelper.add({
      application: 'water_vml',
      badLogins: 3,
      username: generateExternalEmailAddress()
    })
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
    it('adds one to the bad logins for the user and returns the new count', async () => {
      const result = await IncrementBadLoginsDal(user.id)

      const updatedUser = await UserModel.query().findById(user.id)

      expect(result).toEqual({ badLogins: 4 })
      expect(updatedUser).toEqual({
        ...user,
        badLogins: 4,
        updatedAt: date
      })
    })

    it('does not update other users', async () => {
      const unchangedUser = await UserModel.query().findById(otherUser.id)

      expect(unchangedUser).toEqual(otherUser)
    })
  })

  describe('when the user has no bad logins recorded', () => {
    let userWithNoBadLogins

    beforeAll(async () => {
      userWithNoBadLogins = await UserHelper.add({
        application: 'water_vml',
        badLogins: null,
        username: generateExternalEmailAddress()
      })
    })

    afterAll(async () => {
      await userWithNoBadLogins.$query().delete()
    })

    it('sets the bad logins to one', async () => {
      const result = await IncrementBadLoginsDal(userWithNoBadLogins.id)

      expect(result).toEqual({ badLogins: 1 })
    })
  })
})
