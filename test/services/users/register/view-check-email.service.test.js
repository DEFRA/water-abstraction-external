// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Thing under test
import ViewCheckEmailService from '../../../../src/services/users/register/view-check-email.service.js'

describe('Users - Register - View Check Email service', () => {
  let yarStub

  beforeEach(() => {
    yarStub = YarStub()
  })

  describe('when the email address has been flashed', () => {
    beforeEach(() => {
      yarStub.flash.mockReturnValue(['licences@bigfarm.co.uk'])
    })

    it('returns page data for the view, with the email address', () => {
      const result = ViewCheckEmailService(yarStub)

      expect(yarStub.flash).toHaveBeenCalledWith('email')
      expect(result).toEqual({
        email: 'licences@bigfarm.co.uk',
        pageTitle: 'Confirm your email address',
        sendAgainLink: '/ext/users/register/resend-email'
      })
    })
  })

  describe('when the email address has not been flashed', () => {
    beforeEach(() => {
      yarStub.flash.mockReturnValue([])
    })

    it('returns page data for the view, without the email address', () => {
      const result = ViewCheckEmailService(yarStub)

      expect(result).toEqual({
        email: undefined,
        pageTitle: 'Confirm your email address',
        sendAgainLink: '/ext/users/register/resend-email'
      })
    })
  })
})
