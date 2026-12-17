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

  beforeEach(() => {
    userId = generateUserId()
  })

  describe('when it is the first attempt of the day', () => {
    beforeEach(async () => {
      await UserReauthenticationHelper.add({ attempts: 5, referenceDate: new Date('2026-01-01'), userId })
    })

    it('creates a record for today and returns 0', async () => {
      const result = await RecordPasswordAttemptDal(userId)

      const records = await UserReauthenticationModel.query()
        .select(['attempts'])
        .where('userId', userId)
        .orderBy('referenceDate')

      expect(result).toEqual(0)
      expect(records).toEqual([{ attempts: 5 }, { attempts: 0 }])
    })
  })

  describe('when the user has already made an attempt today', () => {
    beforeEach(async () => {
      await RecordPasswordAttemptDal(userId)
    })

    it('adds 1 to the attempts and returns the new total', async () => {
      const result = await RecordPasswordAttemptDal(userId)

      const records = await UserReauthenticationModel.query().select(['attempts']).where('userId', userId)

      expect(result).toEqual(1)
      expect(records).toEqual([{ attempts: 1 }])
    })
  })
})
