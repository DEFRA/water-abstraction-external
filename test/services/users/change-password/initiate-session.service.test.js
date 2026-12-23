// Test framework
import { afterEach, describe, expect, it } from 'vitest'

// Test helpers
import SessionModel from 'water-abstraction-engine/models/session.model.js'

// Thing under test
import InitiateSessionService from '../../../../src/services/users/change-password/initiate-session.service.js'

describe('Users - Change Password - Initiate Session service', () => {
  let matchingSession

  afterEach(async () => {
    await matchingSession.$query().delete()
  })

  describe('when called', () => {
    it('creates a new session record, with the URL to redirect to once the password is confirmed', async () => {
      const result = await InitiateSessionService()

      matchingSession = await SessionModel.query().findById(result.id)

      expect(matchingSession).toEqual({
        createdAt: matchingSession.createdAt,
        data: { redirectUrl: `/ext/users/change-password/${result.id}/new-password` },
        id: result.id,
        redirectUrl: `/ext/users/change-password/${result.id}/new-password`,
        updatedAt: matchingSession.updatedAt
      })
    })
  })
})
