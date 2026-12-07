// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import * as CreateNotificationDal from '../../../../src/dal/notifications/create-notification.dal.js'
import * as SendSecurityCodeLetterService from '../../../../src/services/licences/add/send-security-code-letter.service.js'

// Thing under test
import SubmitCheckService from '../../../../src/services/licences/add/submit-check.service.js'

const { domains } = ServerConfig

describe('Licences - Add - Submit Check Service', () => {
  let createNotificationStub
  let notification
  let sendSecurityCodeLetterStub
  let session
  let sessionData

  beforeEach(() => {
    notification = { id: generateUUID() }

    sessionData = {
      address: AddressHelper.defaults(),
      fao: null,
      licenceHolder: 'Example Trading Ltd',
      licenceRef: '01/123'
    }

    session = SessionModelStub(sessionData)

    createNotificationStub = vi.spyOn(CreateNotificationDal, 'default').mockResolvedValue(notification)
    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    sendSecurityCodeLetterStub = vi.spyOn(SendSecurityCodeLetterService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('creates the security code letter notification and sends the letter', async () => {
      await SubmitCheckService(session.id)

      expect(createNotificationStub).toHaveBeenCalledWith({
        messageRef: 'security_code_letter',
        messageType: 'letter',
        personalisation: {
          accesscode: 'ABC12',
          address_line_1: 'Example Trading Ltd',
          address_line_2: 'ENVIRONMENT AGENCY',
          address_line_3: 'HORIZON HOUSE',
          address_line_4: 'DEANERY ROAD',
          address_line_5: 'BRISTOL',
          address_line_6: 'BS1 5AH',
          licence_ref: '01/123',
          licenceholder: 'Example Trading Ltd',
          siteaddress: domains.external
        },
        recipient: 'n/a',
        templateId: '922099a9-c4df-4bb7-897a-6326974ebb07'
      })
      expect(sendSecurityCodeLetterStub).toHaveBeenCalledWith(notification)
    })

    it('returns the redirect URL for the "letter sent" page for the notification', async () => {
      const result = await SubmitCheckService(session.id)

      expect(result).toEqual({ redirectUrl: `/ext/licences/add/letter-sent/${notification.id}` })
    })
  })
})
