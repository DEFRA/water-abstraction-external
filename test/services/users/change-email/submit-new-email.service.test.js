// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitNewEmailService from '../../../../src/services/users/change-email/submit-new-email.service.js'

describe('Users - Change Email - New Email Service', () => {
  let auth
  let payload
  let session
  let sessionData

  beforeEach(() => {
    auth = { credentials: { user: { username: 'current@example.com' } } }

    payload = { confirmEmail: 'new@example.com', email: 'new@example.com' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitNewEmailService(session.id, payload, auth)

      expect(session.newEmail).toEqual('new@example.com')
      expect(session.$update).toHaveBeenCalled()
    })

    it('continues the journey', async () => {
      const result = await SubmitNewEmailService(session.id, payload, auth)

      expect(result).toEqual({})
    })
  })

  describe('when the email addresses are submitted in different cases', () => {
    beforeEach(() => {
      payload = { confirmEmail: 'new@EXAMPLE.com', email: 'New@Example.com' }
    })

    it('saves the email address in lowercase', async () => {
      await SubmitNewEmailService(session.id, payload, auth)

      expect(session.newEmail).toEqual('new@example.com')
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { confirmEmail: 'current@example.com', email: 'current@example.com' }
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitNewEmailService(session.id, payload, auth)

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        confirmEmail: 'current@example.com',
        email: 'current@example.com',
        error: {
          email: {
            text: 'Enter a different email address to your current one'
          },
          errorList: [
            {
              href: '#email',
              text: 'Enter a different email address to your current one'
            }
          ]
        },
        pageTitle: 'Change your email address'
      })
    })
  })
})
