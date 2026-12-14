// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchNotificationDal from '../../../../src/dal/notifications/fetch-notification.dal.js'

// Thing under test
import ViewLetterSentService from '../../../../src/services/licences/add/view-letter-sent.service.js'

describe('Licences - Add - Letter Sent Service', () => {
  let fetchNotificationStub
  let notification

  beforeEach(() => {
    notification = {
      id: generateUUID(),
      personalisation: {
        address_line_1: 'Example Trading Ltd',
        address_line_2: 'ENVIRONMENT AGENCY',
        address_line_3: 'BS1 5AH'
      }
    }

    fetchNotificationStub = vi.spyOn(FetchNotificationDal, 'default').mockResolvedValue(notification)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('fetches the notification', async () => {
      await ViewLetterSentService(notification.id)

      expect(fetchNotificationStub).toHaveBeenCalledWith(notification.id)
    })

    it('returns page data for the view', async () => {
      const result = await ViewLetterSentService(notification.id)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        address: ['Example Trading Ltd', 'ENVIRONMENT AGENCY', 'BS1 5AH'],
        links: {
          addAnotherLicence: '/ext/licences/add/setup'
        },
        pageTitle: 'We are sending you a letter'
      })
    })
  })
})
