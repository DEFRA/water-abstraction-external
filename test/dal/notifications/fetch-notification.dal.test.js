// Test framework
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import NotificationHelper from 'water-abstraction-engine/test/helpers/notification.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchNotificationDal from '../../../src/dal/notifications/fetch-notification.dal.js'

describe('Notifications - Fetch Notification DAL', () => {
  let notification

  beforeAll(async () => {
    notification = await NotificationHelper.add({
      messageRef: 'security_code_letter',
      messageType: 'letter',
      personalisation: { address_line_1: 'Example Trading Ltd', address_line_2: 'BS1 5AH' }
    })
  })

  afterAll(async () => {
    await notification.$query().delete()
  })

  describe('when the notification exists', () => {
    it('returns the notification', async () => {
      const result = await FetchNotificationDal(notification.id)

      expect(result).toEqual({
        id: notification.id,
        personalisation: { address_line_1: 'Example Trading Ltd', address_line_2: 'BS1 5AH' }
      })
    })
  })

  describe('when the notification does not exist', () => {
    it('returns undefined', async () => {
      const result = await FetchNotificationDal(generateUUID())

      expect(result).toBeUndefined()
    })
  })
})
