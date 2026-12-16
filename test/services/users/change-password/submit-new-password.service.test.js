// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as CheckPasswordConfirmedService from '../../../../src/services/users/change-password/check-password-confirmed.service.js'

// Thing under test
import SubmitNewPasswordService from '../../../../src/services/users/change-password/submit-new-password.service.js'

describe('Users - Change Password - New Password Service', () => {
  let checkPasswordConfirmedStub
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = { placeholder: 'change me' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    checkPasswordConfirmedStub = vi.spyOn(CheckPasswordConfirmedService, 'default').mockReturnValue(true)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitNewPasswordService(session.id, payload)

      expect(session).toEqual(session)
      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitNewPasswordService(session.id, payload)

      expect(result).toEqual({ redirectUrl: '/ext/users/change-password/success' })
    })
  })

  describe('when the password has not been confirmed in the last 10 minutes', () => {
    beforeEach(() => {
      checkPasswordConfirmedStub.mockReturnValue(false)
    })

    it('does not save the submitted value', async () => {
      await SubmitNewPasswordService(session.id, payload)

      expect(session.$update).not.toHaveBeenCalled()
    })

    it('returns the current password page to redirect to', async () => {
      const result = await SubmitNewPasswordService(session.id, payload)

      expect(result).toEqual({ redirectUrl: `/ext/users/change-password/${session.id}/current-password` })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitNewPasswordService(session.id, payload)

      expect(result).toEqual({
        backLink: {
          href: '',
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
