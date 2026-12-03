// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Thing under test
import ViewEmailService from '../../../../src/services/users/reset-password/view-email.service.js'

describe('Users - Reset Password - View Email service', () => {
  let yarStub

  beforeEach(() => {
    yarStub = YarStub()
    yarStub.flash.mockReturnValue([])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewEmailService(yarStub)

      expect(result).toEqual({
        email: null,
        notification: undefined,
        pageTitle: 'Reset your password'
      })
    })

    describe('and there is a notification to be displayed', () => {
      let notification

      beforeEach(() => {
        notification = {
          text: 'Links only work for 48 hours, and only the most recent link we sent works.',
          titleText: 'Link expired'
        }

        yarStub.flash.mockReturnValue([notification])
      })

      it('returns the notification', () => {
        const result = ViewEmailService(yarStub)

        expect(yarStub.flash).toHaveBeenCalledWith('notification')
        expect(result.notification).toEqual(notification)
      })
    })
  })
})
