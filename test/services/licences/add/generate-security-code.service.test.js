// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import GenerateSecurityCodeService from '../../../../src/services/licences/add/generate-security-code.service.js'

describe('Licences - Add - Generate Security Code service', () => {
  describe('when called', () => {
    it('returns a 5 character code', () => {
      const result = GenerateSecurityCodeService()

      expect(result).toHaveLength(5)
    })

    it('only uses letters and numbers that are not easily confused', () => {
      const results = Array.from({ length: 1000 }, () => {
        return GenerateSecurityCodeService()
      }).join('')

      expect(results).toMatch(/^[2-9a-km-zA-HJ-NP-Z]+$/)
    })

    it('returns a different code each time', () => {
      const result = GenerateSecurityCodeService()

      expect(GenerateSecurityCodeService()).not.toEqual(result)
    })
  })
})
