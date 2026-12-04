// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitLicenceNumberService from '../../../../src/services/licences/add/submit-licence-number.service.js'

describe('Licences - Add - Submit Licence Number Service', () => {
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = { placeholder: 'change me' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitLicenceNumberService(session.id, payload)

      expect(session.$update).toHaveBeenCalled()
    })

    describe('and the check page has not been visited', () => {
      it('returns the redirect URL for the "select-licences" page', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/select-licences` })
      })
    })

    describe('and the check page has been visited', () => {
      beforeEach(() => {
        session = SessionModelStub({ checkPageVisited: true })

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('returns the redirect URL for the "check" page', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitLicenceNumberService(session.id, payload)

      expect(result).toEqual({
        backLink: {
          href: '/licences',
          text: 'Back'
        },
        error: {
          errorList: [
            {
              href: '#placeholder',
              text: '"placeholder" is required'
            }
          ],
          placeholder: {
            text: '"placeholder" is required'
          }
        },
        pageTitle: ''
      })
    })
  })
})
