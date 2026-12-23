// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitNewEmailService from '../../../../src/services/users/change-email/submit-new-email.service.js'

describe('Users - Change Email - New Email Service', () => {
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = { placeholder: 'change me' }
    sessionData = { passwordConfirmed: true }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitNewEmailService(session.id, payload)

      expect(session).toEqual(session)
      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitNewEmailService(session.id, payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitNewEmailService(session.id, payload)

      expect(result).toEqual({
        backLink: {
          href: '/account',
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
        pageTitle: 'Change your email address'
      })
    })
  })

  describe('when the current password has not been confirmed', () => {
    beforeEach(() => {
      session = SessionModelStub({})

      FetchSessionDal.default.mockResolvedValue(session)
    })

    it('throws an error', async () => {
      await expect(SubmitNewEmailService(session.id, payload)).rejects.toThrow('Current password not confirmed')
    })
  })
})
