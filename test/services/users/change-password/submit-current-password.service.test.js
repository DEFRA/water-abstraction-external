// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitCurrentPasswordService from '../../../../src/services/users/change-password/submit-current-password.service.js'

describe('Users - Change Password - Submit Current Password Service', () => {
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = { password: 'Password1!' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitCurrentPasswordService(session.id, payload)

      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitCurrentPasswordService(session.id, payload)

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        error: {
          errorList: [
            {
              href: '#password',
              text: 'Enter your password'
            }
          ],
          password: {
            text: 'Enter your password'
          }
        },
        pageTitle: 'For security, confirm your password first'
      })
    })
  })
})
