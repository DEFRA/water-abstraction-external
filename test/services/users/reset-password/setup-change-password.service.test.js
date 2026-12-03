// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CheckResetLinkService from '../../../../src/services/users/check-reset-link.service.js'

// Thing under test
import SetupChangePasswordService from '../../../../src/services/users/reset-password/setup-change-password.service.js'

describe('Users - Reset Password - Setup Change Password service', () => {
  let resetGuid
  let yarStub

  beforeEach(() => {
    resetGuid = generateUUID()

    yarStub = YarStub()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when the link is valid', () => {
    beforeEach(() => {
      vi.spyOn(CheckResetLinkService, 'default').mockResolvedValue(true)
    })

    it('checks the link', async () => {
      await SetupChangePasswordService(resetGuid, yarStub)

      expect(CheckResetLinkService.default).toHaveBeenCalledWith(resetGuid, yarStub)
    })

    it('returns the redirect URL for the change password page', async () => {
      const result = await SetupChangePasswordService(resetGuid, yarStub)

      expect(result).toEqual({ redirectUrl: `/ext/users/reset-password/change-password/${resetGuid}` })
    })
  })

  describe('when the link is not valid', () => {
    beforeEach(() => {
      vi.spyOn(CheckResetLinkService, 'default').mockResolvedValue(false)
    })

    it('returns the redirect URL for the reset password email page', async () => {
      const result = await SetupChangePasswordService(resetGuid, yarStub)

      expect(result).toEqual({ redirectUrl: '/ext/users/reset-password/email' })
    })
  })
})
