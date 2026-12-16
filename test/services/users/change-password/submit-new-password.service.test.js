// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitNewPasswordService from '../../../../src/services/users/change-password/submit-new-password.service.js'

describe('Users - Change Password - New Password Service', () => {
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = { confirmPassword: 'Password1!', password: 'Password1!' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitNewPasswordService(session.id, payload)

      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitNewPasswordService(session.id, payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitNewPasswordService(session.id, payload)

      expect(result).toEqual({
        confirmPassword: null,
        error: {
          confirmPassword: {
            text: 'Passwords must match'
          },
          errorList: [
            {
              href: '#password',
              text: 'Your password must be at least 8 characters long'
            },
            {
              href: '#confirmPassword',
              text: 'Passwords must match'
            }
          ],
          password: {
            text: 'Your password must be at least 8 characters long'
          }
        },
        pageTitle: 'Change your password',
        password: null
      })
    })
  })
})
