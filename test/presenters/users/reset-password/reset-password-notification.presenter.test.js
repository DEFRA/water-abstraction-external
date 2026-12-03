// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import ResetPasswordNotificationPresenter from '../../../../src/presenters/users/reset-password/reset-password-notification.presenter.js'

const { domains } = ServerConfig

describe('Users - Reset Password - Reset Password Notification presenter', () => {
  const email = 'licences@bigfarm.co.uk'

  let resetGuid

  beforeEach(() => {
    resetGuid = generateUUID()
  })

  describe('when called', () => {
    it('returns the data needed to create the notification', () => {
      const result = ResetPasswordNotificationPresenter(email, resetGuid)

      expect(result).toEqual({
        messageRef: 'password_reset_email',
        messageType: 'email',
        personalisation: {
          reset_url: `${domains.external}/ext/users/reset-password/change-password/setup/${resetGuid}`
        },
        recipient: email
      })
    })
  })
})
