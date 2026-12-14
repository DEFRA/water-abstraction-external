// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import ViewSecurityCodeService from '../../../../src/services/licences/register/view-security-code.service.js'

describe('Licences - Register - View Security Code Service', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = ViewSecurityCodeService()

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        pageTitle: 'Enter your security code',
        securityCode: null
      })
    })
  })
})
