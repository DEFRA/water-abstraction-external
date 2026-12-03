// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CreateNotificationDal from '../../../../src/dal/notifications/create-notification.dal.js'
import * as FetchUserByEmailDal from '../../../../src/dal/users/fetch-user-by-email.dal.js'
import * as SendResetPasswordEmailService from '../../../../src/services/users/reset-password/send-reset-password-email.service.js'
import * as UpdateResetGuidDal from '../../../../src/dal/users/update-reset-guid.dal.js'

// Thing under test
import ResetPasswordService from '../../../../src/services/users/reset-password/reset-password.service.js'

const { domains } = ServerConfig

describe('Users - Reset Password - Reset Password service', () => {
  const email = 'licences@bigfarm.co.uk'

  let createNotificationStub
  let fetchUserByEmailStub
  let notification
  let resetGuid
  let sendResetPasswordEmailStub
  let updateResetGuidStub

  beforeEach(() => {
    notification = { id: generateUUID() }
    resetGuid = generateUUID()

    createNotificationStub = vi.spyOn(CreateNotificationDal, 'default').mockResolvedValue(notification)
    fetchUserByEmailStub = vi.spyOn(FetchUserByEmailDal, 'default').mockResolvedValue(undefined)
    updateResetGuidStub = vi.spyOn(UpdateResetGuidDal, 'default').mockResolvedValue(resetGuid)
    sendResetPasswordEmailStub = vi.spyOn(SendResetPasswordEmailService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when an enabled account exists for the email address', () => {
    beforeEach(() => {
      fetchUserByEmailStub.mockResolvedValue({ enabled: true, id: 123, lastLogin: null })
    })

    it('looks up the user by the email address', async () => {
      await ResetPasswordService(email)

      expect(fetchUserByEmailStub).toHaveBeenCalledWith(email)
    })

    it('sets a new reset GUID, creates the reset password notification and sends the reset password email', async () => {
      await ResetPasswordService(email)

      expect(updateResetGuidStub).toHaveBeenCalledWith(123)
      expect(createNotificationStub).toHaveBeenCalledWith({
        messageRef: 'password_reset_email',
        messageType: 'email',
        personalisation: {
          reset_url: `${domains.external}/ext/users/reset-password/change-password/setup/${resetGuid}`
        },
        recipient: email
      })
      expect(sendResetPasswordEmailStub).toHaveBeenCalledWith(notification)
    })
  })

  describe('when a disabled account exists for the email address', () => {
    beforeEach(() => {
      fetchUserByEmailStub.mockResolvedValue({ enabled: false, id: 123, lastLogin: null })
    })

    it('does not set a reset GUID, create a notification or send an email', async () => {
      await ResetPasswordService(email)

      expect(updateResetGuidStub).not.toHaveBeenCalled()
      expect(createNotificationStub).not.toHaveBeenCalled()
      expect(sendResetPasswordEmailStub).not.toHaveBeenCalled()
    })
  })

  describe('when no account exists for the email address', () => {
    it('does not set a reset GUID, create a notification or send an email', async () => {
      await ResetPasswordService(email)

      expect(updateResetGuidStub).not.toHaveBeenCalled()
      expect(createNotificationStub).not.toHaveBeenCalled()
      expect(sendResetPasswordEmailStub).not.toHaveBeenCalled()
    })
  })
})
