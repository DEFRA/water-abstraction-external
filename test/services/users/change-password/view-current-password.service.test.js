// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewCurrentPasswordService from '../../../../src/services/users/change-password/view-current-password.service.js'

describe('Users - Change Password - View Current Password Service', () => {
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
      const result = await ViewCurrentPasswordService(session.id)

      expect(result).toEqual({
        backLink: {
          href: '/account',
          text: 'Back'
        },
        pageTitle: 'For security, confirm your password first'
      })
    })
  })
})
