// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CheckResetLinkService from '../../../../src/services/users/check-reset-link.service.js'

// Thing under test
import SetupCreatePasswordService from '../../../../src/services/users/register/setup-create-password.service.js'

describe('Users - Register - Setup Create Password service', () => {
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
      await SetupCreatePasswordService(resetGuid, yarStub)

      expect(CheckResetLinkService.default).toHaveBeenCalledWith(resetGuid, yarStub)
    })

    it('returns the redirect URL for the create password page', async () => {
      const result = await SetupCreatePasswordService(resetGuid, yarStub)

      expect(result).toEqual({ redirectUrl: `/ext/users/register/create-password/${resetGuid}` })
    })
  })

  describe('when the link is not valid', () => {
    beforeEach(() => {
      vi.spyOn(CheckResetLinkService, 'default').mockResolvedValue(false)
    })

    it('returns the redirect URL for the enter email page', async () => {
      const result = await SetupCreatePasswordService(resetGuid, yarStub)

      expect(result).toEqual({ redirectUrl: '/ext/users/register/email' })
    })
  })
})
