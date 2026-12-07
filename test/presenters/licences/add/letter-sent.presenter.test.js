// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import LetterSentPresenter from '../../../../src/presenters/licences/add/letter-sent.presenter.js'

describe('Licences - Add - Letter Sent Presenter', () => {
  let notification

  beforeEach(() => {
    notification = {
      id: generateUUID(),
      personalisation: {
        accesscode: 'ABC12',
        address_line_1: 'Accounts department',
        address_line_2: 'Example Trading Ltd',
        address_line_3: 'ENVIRONMENT AGENCY',
        address_line_4: 'HORIZON HOUSE',
        address_line_5: 'DEANERY ROAD',
        address_line_6: 'BRISTOL',
        address_line_7: 'BS1 5AH',
        licence_ref: '01/123',
        licenceholder: 'Example Trading Ltd',
        siteaddress: 'https://example.com'
      }
    }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = LetterSentPresenter(notification)

      expect(result).toEqual({
        address: [
          'Accounts department',
          'Example Trading Ltd',
          'ENVIRONMENT AGENCY',
          'HORIZON HOUSE',
          'DEANERY ROAD',
          'BRISTOL',
          'BS1 5AH'
        ],
        links: {
          addAnotherLicence: '/ext/licences/add/setup'
        },
        pageTitle: 'We are sending you a letter'
      })
    })
  })
})
