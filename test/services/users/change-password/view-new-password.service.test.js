// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as CheckPasswordConfirmedService from '../../../../src/services/users/change-password/check-password-confirmed.service.js'

// Thing under test
import ViewNewPasswordService from '../../../../src/services/users/change-password/view-new-password.service.js'

describe('Users - Change Password - New Password Service', () => {
  let checkPasswordConfirmedStub
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    checkPasswordConfirmedStub = vi.spyOn(CheckPasswordConfirmedService, 'default').mockReturnValue(true)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewNewPasswordService(session.id)

      expect(result).toEqual({
        backLink: {
          href: '',
          text: 'Back'
        },
        pageTitle: ''
      })
    })
  })

  describe('when the password has not been confirmed in the last 10 minutes', () => {
    beforeEach(() => {
      checkPasswordConfirmedStub.mockReturnValue(false)
    })

    it('returns the current password page to redirect to', async () => {
      const result = await ViewNewPasswordService(session.id)

      expect(result).toEqual({ redirectUrl: `/ext/users/change-password/${session.id}/current-password` })
    })
  })
})
