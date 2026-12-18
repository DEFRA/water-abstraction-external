// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import UserReauthenticationHelper from 'water-abstraction-engine/test/helpers/user-reauthentication.helper.js'
import UserReauthenticationModel from 'water-abstraction-engine/models/user-reauthentication.model.js'
import { generateUserId } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import ResetPasswordAttemptsDal from '../../../src/dal/users/reset-password-attempts.dal.js'

describe('Users - Reset Password Attempts DAL', () => {
  let otherUserReauthentication
  let previousUserReauthentication
  let userId
  let userReauthentication

  beforeEach(async () => {
    userId = generateUserId()

    previousUserReauthentication = await UserReauthenticationHelper.add({
      attempts: 5,
      referenceDate: new Date('2026-01-01'),
      userId
    })
    userReauthentication = await UserReauthenticationHelper.add({ attempts: 3, userId })
    otherUserReauthentication = await UserReauthenticationHelper.add({ attempts: 4 })
  })

  describe('when called', () => {
    it("resets the attempts on today's record, leaving those for other days unchanged", async () => {
      await ResetPasswordAttemptsDal(userId)

      const userReauthentications = await UserReauthenticationModel.query()
        .where('userId', userId)
        .orderBy('referenceDate')

      expect(userReauthentications).toEqual([
        previousUserReauthentication,
        {
          ...userReauthentication,
          attempts: 0,
          updatedAt: expect.any(Date)
        }
      ])
    })

    it('does not reset the attempts of other users', async () => {
      await ResetPasswordAttemptsDal(userId)

      const unchangedUserReauthentication = await UserReauthenticationModel.query().findById(
        otherUserReauthentication.id
      )

      expect(unchangedUserReauthentication).toEqual(otherUserReauthentication)
    })
  })
})
