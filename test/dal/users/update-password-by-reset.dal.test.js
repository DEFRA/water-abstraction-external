// Test framework
import { beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import bcryptjs from 'water-abstraction-engine/wrappers/bcryptjs.wrapper.js'
import UserHelper from 'water-abstraction-engine/test/helpers/user.helper.js'
import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateExternalEmailAddress, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import UpdatePasswordByResetDal from '../../../src/dal/users/update-password-by-reset.dal.js'

describe('Users - Update Password By Reset DAL', () => {
  let otherUser
  let resetGuid
  let user

  beforeAll(async () => {
    resetGuid = generateUUID()

    user = await UserHelper.add({
      application: 'water_vml',
      badLogins: 3,
      resetGuid,
      resetRequired: 1,
      username: generateExternalEmailAddress()
    })

    otherUser = await UserHelper.add({
      application: 'water_vml',
      badLogins: 3,
      resetGuid: generateUUID(),
      resetRequired: 1,
      username: generateExternalEmailAddress()
    })
  })

  describe('when called', () => {
    it('sets the hashed password and clears the reset details for the user with the reset GUID', async () => {
      await UpdatePasswordByResetDal(resetGuid, 'Password1!')

      const updatedUser = await UserModel.query().findById(user.id)

      expect(bcryptjs.compareSync('Password1!', updatedUser.password)).toBe(true)
      expect(updatedUser.badLogins).toEqual(0)
      expect(updatedUser.resetGuid).toBeNull()
      expect(updatedUser.resetRequired).toEqual(0)
    })

    it('does not update other users', async () => {
      const unchangedUser = await UserModel.query().findById(otherUser.id)

      expect(unchangedUser.password).toEqual(otherUser.password)
      expect(unchangedUser.badLogins).toEqual(3)
      expect(unchangedUser.resetGuid).toEqual(otherUser.resetGuid)
      expect(unchangedUser.resetRequired).toEqual(1)
    })
  })
})
