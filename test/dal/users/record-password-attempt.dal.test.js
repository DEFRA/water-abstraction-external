// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import UserReauthenticationHelper from 'water-abstraction-engine/test/helpers/user-reauthentication.helper.js'
import UserReauthenticationModel from 'water-abstraction-engine/models/user-reauthentication.model.js'
import { generateUserId } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import RecordPasswordAttemptDal from '../../../src/dal/users/record-password-attempt.dal.js'

describe('Users - Record Password Attempt DAL', () => {
  let userId
  let userReauthentication

  beforeEach(() => {
    userId = generateUserId()
  })

  describe('when it is the first attempt of the day', () => {
    beforeEach(async () => {
      userReauthentication = await UserReauthenticationHelper.add({
        attempts: 5,
        referenceDate: new Date('2026-01-01'),
        userId
      })
    })

    it('creates a record for today, leaving those for other days unchanged', async () => {
      await RecordPasswordAttemptDal(userId)

      const userReauthentications = await UserReauthenticationModel.query()
        .where('userId', userId)
        .orderBy('referenceDate')

      expect(userReauthentications).toEqual([
        userReauthentication,
        {
          attempts: 0,
          createdAt: expect.any(Date),
          id: expect.any(String),
          referenceDate: expect.any(Date),
          updatedAt: expect.any(Date),
          userId
        }
      ])
    })
  })

  describe('when the user has already made an attempt today', () => {
    beforeEach(async () => {
      userReauthentication = await UserReauthenticationHelper.add({ userId })
    })

    it("adds 1 to the attempts on today's record", async () => {
      await RecordPasswordAttemptDal(userId)

      const userReauthentications = await UserReauthenticationModel.query().where('userId', userId)

      expect(userReauthentications).toEqual([
        {
          ...userReauthentication,
          attempts: 1,
          updatedAt: expect.any(Date)
        }
      ])
    })

    it('returns the attempts for today', async () => {
      const result = await RecordPasswordAttemptDal(userId)

      expect(result).toEqual({
        attempts: 1,
        id: userReauthentication.id,
        userId
      })
    })
  })
})
