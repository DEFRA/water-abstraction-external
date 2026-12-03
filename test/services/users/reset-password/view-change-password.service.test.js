// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import ViewChangePasswordService from '../../../../src/services/users/reset-password/view-change-password.service.js'

describe('Users - Reset Password - Change Password Service', () => {
  let resetGuid

  beforeEach(() => {
    resetGuid = generateUUID()
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewChangePasswordService(resetGuid)

      expect(result).toEqual({
        confirmPassword: null,
        pageTitle: 'Change your password',
        password: null
      })
    })
  })
})
