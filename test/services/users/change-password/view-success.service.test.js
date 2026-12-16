// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewSuccessService from '../../../../src/services/users/change-password/view-success.service.js'

describe('Users - Change Password - Success Service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewSuccessService()

      expect(result).toEqual({
        licencesLink: '/licences',
        pageTitle: 'Your password has been changed'
      })
    })
  })
})
