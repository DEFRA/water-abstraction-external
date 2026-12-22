// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import GlobalNotifierStub from 'water-abstraction-engine/test/stubs/global-notifier.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CreateEmailRequest from 'water-abstraction-engine/requests/notify/create-email.request.js'
import * as UpdateNotificationDal from 'water-abstraction-engine/dal/notifications/update-notification.dal.js'

// Thing under test
import SendPasswordLockedEmailService from '../../../src/services/users/send-password-locked-email.service.js'

describe('Users - Send Password Locked Email service', () => {
  let createEmailRequestStub
  let notification
  let notifierStub
  let notifyId
  let updateNotificationStub

  beforeEach(() => {
    notifyId = generateUUID()

    notification = {
      id: generateUUID(),
      messageRef: 'password_locked_email',
      messageType: 'email',
      personalisation: { reset_url: 'https://external.com/link' },
      recipient: 'licences@bigfarm.co.uk'
    }

    updateNotificationStub = vi.spyOn(UpdateNotificationDal, 'default').mockResolvedValue()

    // The service depends on GlobalNotifier to have been set. This happens in the GlobalNotifierPlugin when the app
    // starts up. As we're not creating an instance of Hapi server in this test we set it directly with our own stub
    notifierStub = GlobalNotifierStub()
    globalThis.GlobalNotifier = notifierStub
  })

  afterEach(() => {
    vi.restoreAllMocks()
    delete globalThis.GlobalNotifier
  })

  describe('when the email is sent to Notify successfully', () => {
    beforeEach(() => {
      createEmailRequestStub = vi.spyOn(CreateEmailRequest, 'default').mockResolvedValue({
        response: {
          body: {
            content: { body: 'The email text' },
            id: notifyId
          },
          statusCode: 201
        },
        succeeded: true
      })
    })

    it('sends the email using the notification recipient and personalisation', async () => {
      await SendPasswordLockedEmailService(notification)

      expect(createEmailRequestStub).toHaveBeenCalledWith(
        '985907b6-8930-4985-9d27-17369b07e22a',
        'licences@bigfarm.co.uk',
        {
          personalisation: { reset_url: 'https://external.com/link' }
        }
      )
    })

    it('records the result against the notification', async () => {
      await SendPasswordLockedEmailService(notification)

      expect(updateNotificationStub).toHaveBeenCalledWith(notification, {
        notifyId,
        notifyStatus: 'created',
        plaintext: 'The email text',
        status: 'pending'
      })
    })

    it('does not log an error', async () => {
      await SendPasswordLockedEmailService(notification)

      expect(notifierStub.omfg).not.toHaveBeenCalled()
    })
  })

  describe('when the request to Notify fails', () => {
    beforeEach(() => {
      vi.spyOn(CreateEmailRequest, 'default').mockResolvedValue({
        response: {
          body: { errors: [{ error: 'BadRequestError', message: 'Missing personalisation: reset_url' }] },
          statusCode: 400
        },
        succeeded: false
      })
    })

    it('records the error against the notification', async () => {
      await SendPasswordLockedEmailService(notification)

      expect(updateNotificationStub).toHaveBeenCalledWith(notification, {
        notifyError:
          '{"errors":[{"error":"BadRequestError","message":"Missing personalisation: reset_url"}],"message":"Request failed with status code 400","status":400}',
        status: 'error'
      })
    })
  })

  describe('when the request to Notify throws an error', () => {
    beforeEach(() => {
      vi.spyOn(CreateEmailRequest, 'default').mockRejectedValue(new Error('Boom'))
    })

    it('logs the error', async () => {
      await SendPasswordLockedEmailService(notification)

      expect(notifierStub.omfg).toHaveBeenCalledWith(
        'Failed when trying to send external user password locked email',
        { notification },
        expect.any(Error)
      )
    })
  })
})
