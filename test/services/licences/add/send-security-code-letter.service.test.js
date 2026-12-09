// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import GlobalNotifierStub from 'water-abstraction-engine/test/stubs/global-notifier.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as CreateLetterRequest from 'water-abstraction-engine/requests/notify/create-letter.request.js'
import * as UpdateNotificationDal from 'water-abstraction-engine/dal/notifications/update-notification.dal.js'

// Thing under test
import SendSecurityCodeLetterService from '../../../../src/services/licences/add/send-security-code-letter.service.js'

describe('Licences - Add - Send Security Code Letter service', () => {
  let createLetterRequestStub
  let notification
  let notifierStub
  let notifyId
  let personalisation
  let updateNotificationStub

  beforeEach(() => {
    notifyId = generateUUID()

    personalisation = {
      accesscode: 'ABC12',
      address_line_1: 'Example Trading Ltd',
      address_line_2: 'ENVIRONMENT AGENCY',
      address_line_3: 'BS1 5AH'
    }

    notification = {
      id: generateUUID(),
      messageRef: 'security_code_letter',
      messageType: 'letter',
      personalisation,
      templateId: '922099a9-c4df-4bb7-897a-6326974ebb07'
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

  describe('when the letter is sent to Notify successfully', () => {
    beforeEach(() => {
      createLetterRequestStub = vi.spyOn(CreateLetterRequest, 'default').mockResolvedValue({
        response: {
          body: {
            content: { body: 'The letter text' },
            id: notifyId
          },
          statusCode: 201
        },
        succeeded: true
      })
    })

    it('sends the letter using the notification template and personalisation', async () => {
      await SendSecurityCodeLetterService(notification)

      expect(createLetterRequestStub).toHaveBeenCalledWith('922099a9-c4df-4bb7-897a-6326974ebb07', {
        personalisation
      })
    })

    it('records the result against the notification', async () => {
      await SendSecurityCodeLetterService(notification)

      expect(updateNotificationStub).toHaveBeenCalledWith(notification, {
        notifyId,
        notifyStatus: 'created',
        plaintext: 'The letter text',
        status: 'pending'
      })
    })

    it('does not log an error', async () => {
      await SendSecurityCodeLetterService(notification)

      expect(notifierStub.omfg).not.toHaveBeenCalled()
    })
  })

  describe('when the request to Notify fails', () => {
    beforeEach(() => {
      vi.spyOn(CreateLetterRequest, 'default').mockResolvedValue({
        response: {
          body: { errors: [{ error: 'BadRequestError', message: 'Missing personalisation: accesscode' }] },
          statusCode: 400
        },
        succeeded: false
      })
    })

    it('records the error against the notification', async () => {
      await SendSecurityCodeLetterService(notification)

      expect(updateNotificationStub).toHaveBeenCalledWith(notification, {
        notifyError:
          '{"errors":[{"error":"BadRequestError","message":"Missing personalisation: accesscode"}],"message":"Request failed with status code 400","status":400}',
        status: 'error'
      })
    })
  })

  describe('when the request to Notify throws an error', () => {
    beforeEach(() => {
      vi.spyOn(CreateLetterRequest, 'default').mockRejectedValue(new Error('Boom'))
    })

    it('logs the error', async () => {
      await SendSecurityCodeLetterService(notification)

      expect(notifierStub.omfg).toHaveBeenCalledWith(
        'Failed when trying to send add licence security code letter',
        { notification },
        expect.any(Error)
      )
    })
  })
})
