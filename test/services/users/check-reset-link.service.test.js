// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserByResetGuidDal from '../../../src/dal/users/fetch-user-by-reset-guid.dal.js'

// Thing under test
import CheckResetLinkService from '../../../src/services/users/check-reset-link.service.js'

describe('Users - Check Reset Link service', () => {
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
    let user

    describe('and it was created 48 hours ago', () => {
      beforeEach(() => {
        user = {
          id: generateUUID(),
          resetGuidCreatedAt: new Date('2026-11-25T10:00:00.000Z'),
          username: 'test@example.com'
        }

        vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue(user)
      })

      it('looks up the user by the reset GUID', async () => {
        await CheckResetLinkService(resetGuid, yarStub)

        expect(FetchUserByResetGuidDal.default).toHaveBeenCalledWith(resetGuid)
      })

      it('does not set a notification', async () => {
        await CheckResetLinkService(resetGuid, yarStub)

        expect(yarStub.flash).not.toHaveBeenCalled()
      })

      it('returns true', async () => {
        const result = await CheckResetLinkService(resetGuid, yarStub)

        expect(result).toBe(true)
      })
    })

    describe('and it was created more than 48 hours ago', () => {
      beforeEach(() => {
        user = {
          id: generateUUID(),
          resetGuidCreatedAt: new Date('2026-11-25T09:59:59.999Z'),
          username: 'test@example.com'
        }

        vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue(user)
      })

      it('sets the link expired notification', async () => {
        await CheckResetLinkService(resetGuid, yarStub)

        const [flashType, notification] = yarStub.flash.mock.calls[0]

        expect(flashType).toEqual('notification')
        expect(notification).toEqual({
          text: 'Links only work for 48 hours, and only the most recent link we sent works.',
          titleText: 'Link expired'
        })
      })

      it('returns false', async () => {
        const result = await CheckResetLinkService(resetGuid, yarStub)

        expect(result).toBe(false)
      })
    })

    describe('and it has no created date', () => {
      beforeEach(() => {
        user = { id: generateUUID(), resetGuidCreatedAt: null, username: 'test@example.com' }

        vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue(user)
      })

      it('sets the link expired notification', async () => {
        await CheckResetLinkService(resetGuid, yarStub)

        const [flashType, notification] = yarStub.flash.mock.calls[0]

        expect(flashType).toEqual('notification')
        expect(notification).toEqual({
          text: 'Links only work for 48 hours, and only the most recent link we sent works.',
          titleText: 'Link expired'
        })
      })

      it('returns false', async () => {
        const result = await CheckResetLinkService(resetGuid, yarStub)

        expect(result).toBe(false)
      })
    })
  })

  describe('when no user has the reset GUID', () => {
    beforeEach(() => {
      vi.spyOn(FetchUserByResetGuidDal, 'default').mockResolvedValue(undefined)
    })

    it('sets the link expired notification', async () => {
      await CheckResetLinkService(resetGuid, yarStub)

      const [flashType, notification] = yarStub.flash.mock.calls[0]

      expect(flashType).toEqual('notification')
      expect(notification).toEqual({
        text: 'Links only work for 48 hours, and only the most recent link we sent works.',
        titleText: 'Link expired'
      })
    })

    it('returns false', async () => {
      const result = await CheckResetLinkService(resetGuid, yarStub)

      expect(result).toBe(false)
    })
  })
})
