// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserPasswordDal from '../../../src/dal/users/fetch-user-password.dal.js'

// Thing under test
import VerifyPasswordService from '../../../src/services/users/verify-password.service.js'

describe('Users - Verify Password service', () => {
  let fetchUserPasswordStub
  let userId

  beforeEach(() => {
    userId = generateUUID()

    fetchUserPasswordStub = vi
      .spyOn(FetchUserPasswordDal, 'default')
      .mockResolvedValue({ id: userId, password: UserModel.generateHashedPassword('Password1!') })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe("when the password matches the one saved against the user's account", () => {
    it("fetches the user's password", async () => {
      await VerifyPasswordService(userId, 'Password1!')

      expect(fetchUserPasswordStub).toHaveBeenCalledWith(userId)
    })

    it('returns true', async () => {
      const result = await VerifyPasswordService(userId, 'Password1!')

      expect(result).toBe(true)
    })
  })

  describe("when the password does not match the one saved against the user's account", () => {
    it('returns false', async () => {
      const result = await VerifyPasswordService(userId, 'Password2!')

      expect(result).toBe(false)
    })
  })

  describe("when the user's password has been voided", () => {
    beforeEach(() => {
      fetchUserPasswordStub.mockResolvedValue({ id: userId, password: 'VOID' })
    })

    it('returns false', async () => {
      const result = await VerifyPasswordService(userId, 'Password1!')

      expect(result).toBe(false)
    })
  })

  describe('when the user does not exist', () => {
    beforeEach(() => {
      fetchUserPasswordStub.mockResolvedValue(undefined)
    })

    it('returns false', async () => {
      const result = await VerifyPasswordService(userId, 'Password1!')

      expect(result).toBe(false)
    })
  })
})
