// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewLockedService from '../../../../src/services/users/change-password/view-locked.service.js'

describe('Users - Change Password - Locked Service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewLockedService()

      expect(result).toEqual({
        licencesLink: '/licences',
        pageTitle: 'Try again later'
      })
    })
  })
})
