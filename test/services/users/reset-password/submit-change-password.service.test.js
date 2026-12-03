// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserByResetGuidDal from '../../../../src/dal/users/fetch-user-by-reset-guid.dal.js'
import * as UpdatePasswordByResetDal from '../../../../src/dal/users/update-password-by-reset.dal.js'

// Thing under test
import SubmitChangePasswordService from '../../../../src/services/users/reset-password/submit-change-password.service.js'

describe('Users - Reset Password - Submit Change Password service', () => {
  let payload
  let resetGuid
  let updatePasswordByResetStub
  let yarStub

  beforeEach(() => {
    resetGuid = generateUUID()

    yarStub = YarStub()

    updatePasswordByResetStub = vi.spyOn(UpdatePasswordByResetDal, 'default').mockResolvedValue()

    vi.useFakeTimers({ now: new Date('2026-11-27T10:00:00.000Z'), toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('when a user has the reset GUID and it was created more than 48 hours ago', () => {
    beforeEach(() => {
      payload = { confirmPassword: 'Password1!', password: 'Password1!' }

      vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue({
        id: 1234,
        resetGuidCreatedAt: new Date('2026-11-25T09:59:59.999Z'),
        username: 'test@example.com'
      })
    })

    it('does not save the password', async () => {
      await SubmitChangePasswordService(resetGuid, payload, yarStub)

      expect(updatePasswordByResetStub).not.toHaveBeenCalled()
    })

    it('sets the link expired notification', async () => {
      await SubmitChangePasswordService(resetGuid, payload, yarStub)

      const [flashType, notification] = yarStub.flash.mock.calls[0]

      expect(flashType).toEqual('notification')
      expect(notification).toEqual({
        text: 'Links only work for 48 hours, and only the most recent link we sent works.',
        titleText: 'Link expired'
      })
    })

    it('returns the redirect URL for the reset password email page', async () => {
      const result = await SubmitChangePasswordService(resetGuid, payload, yarStub)

      expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/email' })
    })
  })

  describe('when a user has the reset GUID and it was created 48 hours ago', () => {
    beforeEach(() => {
      vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue({
        id: 1234,
        resetGuidCreatedAt: new Date('2026-11-25T10:00:00.000Z'),
        username: 'test@example.com'
      })
    })

    describe('and the payload is valid', () => {
      beforeEach(() => {
        payload = { confirmPassword: 'Password1!', password: 'Password1!' }
      })

      it('saves the password for the user with the reset GUID', async () => {
        await SubmitChangePasswordService(resetGuid, payload, yarStub)

        expect(updatePasswordByResetStub).toHaveBeenCalledWith(resetGuid, 'Password1!')
      })

      it('redirects to the sign in page', async () => {
        const result = await SubmitChangePasswordService(resetGuid, payload, yarStub)

        expect(result).toEqual({
          redirectUrl: '/signin'
        })
      })
    })

    describe('and validation fails', () => {
      beforeEach(() => {
        payload = { confirmPassword: 'Password2!', password: 'Password1!' }
      })

      it('does not save the password', async () => {
        await SubmitChangePasswordService(resetGuid, payload, yarStub)

        expect(updatePasswordByResetStub).not.toHaveBeenCalled()
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitChangePasswordService(resetGuid, payload, yarStub)

        expect(result).toEqual({
          confirmPassword: 'Password2!',
          error: {
            confirmPassword: {
              text: 'Passwords must match'
            },
            errorList: [
              {
                href: '#confirmPassword',
                text: 'Passwords must match'
              }
            ]
          },
          pageTitle: 'Change your password',
          password: 'Password1!'
        })
      })
    })
  })

  describe('when no user has the reset GUID', () => {
    beforeEach(() => {
      payload = { confirmPassword: 'Password1!', password: 'Password1!' }

      vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue(undefined)
    })

    it('does not save the password', async () => {
      await SubmitChangePasswordService(resetGuid, payload, yarStub)

      expect(updatePasswordByResetStub).not.toHaveBeenCalled()
    })

    it('sets the link expired notification', async () => {
      await SubmitChangePasswordService(resetGuid, payload, yarStub)

      const [flashType, notification] = yarStub.flash.mock.calls[0]

      expect(flashType).toEqual('notification')
      expect(notification).toEqual({
        text: 'Links only work for 48 hours, and only the most recent link we sent works.',
        titleText: 'Link expired'
      })
    })

    it('returns the redirect URL for the reset password email page', async () => {
      const result = await SubmitChangePasswordService(resetGuid, payload, yarStub)

      expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/email' })
    })
  })
})
