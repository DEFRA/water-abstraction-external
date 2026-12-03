// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserByResetGuidDal from '../../../../src/dal/users/fetch-user-by-reset-guid.dal.js'

// Thing under test
import ViewChangePasswordService from '../../../../src/services/users/reset-password/view-change-password.service.js'

describe('Users - Reset Password - View Change Password service', () => {
  let resetGuid
  let yarStub

  beforeEach(() => {
    resetGuid = generateUUID()

    yarStub = YarStub()

    vi.useFakeTimers({ now: new Date('2026-11-27T10:00:00.000Z'), toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('when a user has the reset GUID', () => {
    describe('and it was created 48 hours ago', () => {
      beforeEach(() => {
        vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue({
          id: 1234,
          resetGuidCreatedAt: new Date('2026-11-25T10:00:00.000Z'),
          username: 'test@example.com'
        })
      })

      it('does not set a notification', async () => {
        await ViewChangePasswordService(resetGuid, yarStub)

        expect(yarStub.flash).not.toHaveBeenCalled()
      })

      it('returns page data for the view', async () => {
        const result = await ViewChangePasswordService(resetGuid, yarStub)

        expect(result).toEqual({
          confirmPassword: null,
          pageTitle: 'Change your password',
          password: null
        })
      })
    })

    describe('and it was created more than 48 hours ago', () => {
      beforeEach(() => {
        vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue({
          id: 1234,
          resetGuidCreatedAt: new Date('2026-11-25T09:59:59.999Z'),
          username: 'test@example.com'
        })
      })

      it('sets the link expired notification', async () => {
        await ViewChangePasswordService(resetGuid, yarStub)

        const [flashType, notification] = yarStub.flash.mock.calls[0]

        expect(flashType).toEqual('notification')
        expect(notification).toEqual({
          text: 'Links only work for 48 hours, and only the most recent link we sent works.',
          titleText: 'Link expired'
        })
      })

      it('returns the redirect URL for the reset password email page', async () => {
        const result = await ViewChangePasswordService(resetGuid, yarStub)

        expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/email' })
      })
    })

    describe('and it has no created date', () => {
      beforeEach(() => {
        vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue({
          id: 1234,
          resetGuidCreatedAt: null,
          username: 'test@example.com'
        })
      })

      it('sets the link expired notification', async () => {
        await ViewChangePasswordService(resetGuid, yarStub)

        const [flashType, notification] = yarStub.flash.mock.calls[0]

        expect(flashType).toEqual('notification')
        expect(notification).toEqual({
          text: 'Links only work for 48 hours, and only the most recent link we sent works.',
          titleText: 'Link expired'
        })
      })

      it('returns the redirect URL for the reset password email page', async () => {
        const result = await ViewChangePasswordService(resetGuid, yarStub)

        expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/email' })
      })
    })
  })

  describe('when no user has the reset GUID', () => {
    beforeEach(() => {
      vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue(undefined)
    })

    it('sets the link expired notification', async () => {
      await ViewChangePasswordService(resetGuid, yarStub)

      const [flashType, notification] = yarStub.flash.mock.calls[0]

      expect(flashType).toEqual('notification')
      expect(notification).toEqual({
        text: 'Links only work for 48 hours, and only the most recent link we sent works.',
        titleText: 'Link expired'
      })
    })

    it('returns the redirect URL for the reset password email page', async () => {
      const result = await ViewChangePasswordService(resetGuid, yarStub)

      expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/email' })
    })
  })
})
