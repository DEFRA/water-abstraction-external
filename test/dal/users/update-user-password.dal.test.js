// Test framework
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateExternalEmailAddress, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import UpdateUserPasswordDal from '../../../src/dal/users/update-user-password.dal.js'

describe('Users - Update User Password DAL', () => {
  const date = new Date('2026-12-22T10:00:00.000Z')

  let otherUser
  let user

  beforeAll(async () => {
    user = await UserHelper.add({
      application: 'water_vml',
      badLogins: 3,
      resetGuid: generateUUID(),
      resetRequired: 1,
      username: generateExternalEmailAddress()
    })

    otherUser = await UserHelper.add({
      application: 'water_vml',
      username: generateExternalEmailAddress()
    })
  })

  beforeEach(() => {
    vi.useFakeTimers({ now: date, toFake: ['Date'] })

    vi.spyOn(UserModel, 'generateHashedPassword').mockReturnValue('hashed-password')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  describe('when called', () => {
    it('sets the hashed password for the user, leaving their other details unchanged', async () => {
      await UpdateUserPasswordDal(user.id, 'Password1!')

      const updatedUser = await UserModel.query().findById(user.id)

      expect(updatedUser).toEqual({
        ...user,
        password: 'hashed-password',
        updatedAt: date
      })
    })

    it('does not update other users', async () => {
      const unchangedUser = await UserModel.query().findById(otherUser.id)

      expect(unchangedUser).toEqual(otherUser)
    })
  })
})
