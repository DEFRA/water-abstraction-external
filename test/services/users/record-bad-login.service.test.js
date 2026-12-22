// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CreateNotificationDal from '../../../src/dal/notifications/create-notification.dal.js'
import * as IncrementBadLoginsDal from '../../../src/dal/users/increment-bad-logins.dal.js'
import * as LockUserDal from '../../../src/dal/users/lock-user.dal.js'
import * as SendPasswordLockedEmailService from '../../../src/services/users/send-password-locked-email.service.js'

// Thing under test
import RecordBadLoginService from '../../../src/services/users/record-bad-login.service.js'

const { domains } = ServerConfig

describe('Users - Record Bad Login service', () => {
  const email = 'licences@bigfarm.co.uk'

  let createNotificationStub
  let incrementBadLoginsStub
  let lockUserStub
  let notification
  let resetGuid
  let sendPasswordLockedEmailStub
  let userId

  beforeEach(() => {
    notification = { id: generateUUID() }
    resetGuid = generateUUID()
    userId = generateUUID()

    createNotificationStub = vi.spyOn(CreateNotificationDal, 'default').mockResolvedValue(notification)
    incrementBadLoginsStub = vi.spyOn(IncrementBadLoginsDal, 'default').mockResolvedValue({ badLogins: 1 })
    lockUserStub = vi.spyOn(LockUserDal, 'default').mockResolvedValue(resetGuid)
    sendPasswordLockedEmailStub = vi.spyOn(SendPasswordLockedEmailService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('increments the bad logins for the user', async () => {
      await RecordBadLoginService(userId, email)

      expect(incrementBadLoginsStub).toHaveBeenCalledWith(userId)
    })
  })

  describe('when the user has not reached the maximum bad logins', () => {
    beforeEach(() => {
      incrementBadLoginsStub.mockResolvedValue({ badLogins: 9 })
    })

    it('does not lock the user, create a notification or send an email', async () => {
      await RecordBadLoginService(userId, email)

      expect(lockUserStub).not.toHaveBeenCalled()
      expect(createNotificationStub).not.toHaveBeenCalled()
      expect(sendPasswordLockedEmailStub).not.toHaveBeenCalled()
    })

    it('returns false', async () => {
      const result = await RecordBadLoginService(userId, email)

      expect(result).toEqual(false)
    })
  })

  describe('when the user has reached the maximum bad logins', () => {
    beforeEach(() => {
      incrementBadLoginsStub.mockResolvedValue({ badLogins: 10 })
    })

    it('locks the user, creates the password locked notification and sends the password locked email', async () => {
      await RecordBadLoginService(userId, email)

      expect(lockUserStub).toHaveBeenCalledWith(userId)
      expect(createNotificationStub).toHaveBeenCalledWith({
        messageRef: 'password_locked_email',
        messageType: 'email',
        personalisation: {
          reset_url: `${domains.external}/ext/users/reset-password/change-password/setup/${resetGuid}`
        },
        recipient: email
      })
      expect(sendPasswordLockedEmailStub).toHaveBeenCalledWith(notification)
    })

    it('returns true', async () => {
      const result = await RecordBadLoginService(userId, email)

      expect(result).toEqual(true)
    })
  })

  describe('when the user has gone past the maximum bad logins', () => {
    beforeEach(() => {
      incrementBadLoginsStub.mockResolvedValue({ badLogins: 11 })
    })

    it('does not lock the user again, create a notification or send an email', async () => {
      await RecordBadLoginService(userId, email)

      expect(lockUserStub).not.toHaveBeenCalled()
      expect(createNotificationStub).not.toHaveBeenCalled()
      expect(sendPasswordLockedEmailStub).not.toHaveBeenCalled()
    })

    it('returns false', async () => {
      const result = await RecordBadLoginService(userId, email)

      expect(result).toEqual(false)
    })
  })
})
