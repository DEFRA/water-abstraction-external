// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewNewPasswordService from '../../../../src/services/users/change-password/view-new-password.service.js'

describe('Users - Change Password - New Password Service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = { passwordConfirmed: true }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewNewPasswordService(session.id)

      expect(result).toEqual({
        confirmPassword: null,
        pageTitle: 'Change your password',
        password: null
      })
    })
  })

  describe('when the current password has not been confirmed', () => {
    beforeEach(() => {
      session = SessionModelStub({})

      FetchSessionDal.default.mockResolvedValue(session)
    })

    it('redirects to the current password page', async () => {
      const result = await ViewNewPasswordService(session.id)

      expect(result).toEqual({ redirectUrl: `/ext/users/change-password/${session.id}/current-password` })
    })
  })
})
