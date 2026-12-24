// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewNewEmailService from '../../../../src/services/users/change-email/view-new-email.service.js'

describe('Users - Change Email - New Email Service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewNewEmailService(session.id)

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        confirmEmail: null,
        email: null,
        pageTitle: 'Change your email address'
      })
    })
  })
})
