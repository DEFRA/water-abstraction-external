// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import AddressHelper from 'water-abstraction-engine/test/helpers/address.helper.js'
import ServerConfig from 'water-abstraction-engine/config/server.config.js'

// Thing under test
import SecurityCodeNotificationPresenter from '../../../../src/presenters/licences/add/security-code-notification.presenter.js'

const { domains } = ServerConfig

describe('Licences - Add - Security Code Notification Presenter', () => {
  let securityCode
  let session

  beforeEach(() => {
    securityCode = 'AB3cd'

    session = {
      address: AddressHelper.defaults(),
      fao: null,
      licenceHolder: 'Example Trading Ltd',
      licenceRef: '01/123'
    }
  })

  describe('when called', () => {
    it('returns the data needed to create the notification', () => {
      const result = SecurityCodeNotificationPresenter(session, securityCode)

      expect(result).toEqual({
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
    })
  })

  describe('the address in the "personalisation" property', () => {
    describe('when a name or department has been entered', () => {
      beforeEach(() => {
        session.fao = 'Accounts department'
      })

      describe('and the address does not use all 7 lines', () => {
        it('adds the name or department above the licence holder', () => {
          const result = SecurityCodeNotificationPresenter(session, securityCode)

          expect(result.personalisation).toEqual(
            expect.objectContaining({
              address_line_1: 'Accounts department',
              address_line_2: 'Example Trading Ltd',
              address_line_3: 'ENVIRONMENT AGENCY',
              address_line_4: 'HORIZON HOUSE',
              address_line_5: 'DEANERY ROAD',
              address_line_6: 'BRISTOL',
              address_line_7: 'BS1 5AH'
            })
          )
        })
      })

      describe('and the address uses all 7 lines', () => {
        beforeEach(() => {
          session.address = AddressHelper.defaults({ address5: 'AVON', address6: 'SOUTH WEST' })
        })

        it('adds the name or department to the start of the first line', () => {
          const result = SecurityCodeNotificationPresenter(session, securityCode)

          expect(result.personalisation).toEqual(
            expect.objectContaining({
              address_line_1: 'Accounts department, Example Trading Ltd',
              address_line_2: 'ENVIRONMENT AGENCY',
              address_line_3: 'HORIZON HOUSE',
              address_line_4: 'DEANERY ROAD',
              address_line_5: 'BRISTOL, AVON',
              address_line_6: 'SOUTH WEST',
              address_line_7: 'BS1 5AH'
            })
          )
        })
      })
    })

    describe('when a name or department has not been entered', () => {
      it('starts the address with the licence holder', () => {
        const result = SecurityCodeNotificationPresenter(session, securityCode)

        expect(result.personalisation.address_line_1).toEqual('Example Trading Ltd')
      })
    })
  })
})
