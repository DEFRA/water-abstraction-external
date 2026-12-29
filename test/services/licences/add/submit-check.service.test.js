// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import * as CreateNotificationDal from '../../../../src/dal/notifications/create-notification.dal.js'
import * as CreateUserVerificationDal from '../../../../src/dal/licences/add/create-user-verification.dal.js'
import * as GenerateSecurityCodeService from '../../../../src/services/licences/add/generate-security-code.service.js'
import * as SendSecurityCodeLetterService from '../../../../src/services/licences/add/send-security-code-letter.service.js'

// Thing under test
import SubmitCheckService from '../../../../src/services/licences/add/submit-check.service.js'

const { domains } = ServerConfig

describe('Licences - Add - Submit Check service', () => {
  let auth
  let createNotificationStub
  let createUserVerificationStub
  let deleteSessionStub
  let licenceDocumentHeaderId
  let notification
  let sendSecurityCodeLetterStub
  let session
  let user

  beforeEach(() => {
    licenceDocumentHeaderId = generateUUID()
    notification = { id: generateUUID() }
    user = { id: generateUUID(), licenceEntityId: generateUUID() }

    auth = { credentials: { user } }

    session = SessionModelStub({
      address: AddressHelper.defaults(),
      fao: null,
      licenceDocumentHeaderId,
      licenceHolder: 'Example Trading Ltd',
      licenceRef: '01/123'
    })

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    vi.spyOn(GenerateSecurityCodeService, 'default').mockReturnValue('AB3cd')

    createNotificationStub = vi.spyOn(CreateNotificationDal, 'default').mockResolvedValue(notification)
    createUserVerificationStub = vi.spyOn(CreateUserVerificationDal, 'default').mockResolvedValue()
    deleteSessionStub = vi.spyOn(DeleteSessionDal, 'default').mockResolvedValue()
    sendSecurityCodeLetterStub = vi.spyOn(SendSecurityCodeLetterService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('creates the user verification with a new security code', async () => {
      await SubmitCheckService(session.id, auth)

      expect(createUserVerificationStub).toHaveBeenCalledWith(user, licenceDocumentHeaderId, 'AB3cd')
    })

    it('creates the security code letter notification and sends the letter', async () => {
      await SubmitCheckService(session.id, auth)

      expect(createNotificationStub).toHaveBeenCalledWith({
        messageRef: 'security_code_letter',
        messageType: 'letter',
        personalisation: {
          accesscode: 'AB3cd',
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

    it('clears the session', async () => {
      await SubmitCheckService(session.id, auth)

      expect(deleteSessionStub).toHaveBeenCalledWith(session.id)
    })

    it('returns the redirect URL for the "letter sent" page for the notification', async () => {
      const result = await SubmitCheckService(session.id, auth)

      expect(result).toEqual({ redirectUrl: `/ext/licences/add/letter-sent/${notification.id}` })
    })
  })
})
