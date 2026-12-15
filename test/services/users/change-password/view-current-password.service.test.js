// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewCurrentPasswordService from '../../../../src/services/users/change-password/view-current-password.service.js'

describe('Users - Change Password - View Current Password Service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewCurrentPasswordService()

      expect(result).toEqual({
        backLink: {
          href: '',
          text: 'Back'
        },
        pageTitle: ''
      })
    })
  })
})
