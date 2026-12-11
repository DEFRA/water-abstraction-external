// Test framework
import { describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import SecurityCodeValidator from '../../../../src/validators/licences/register/security-code.validator.js'

describe('Licences - Register - Security Code Validator', () => {
  const userVerification = { companyEntityId: generateUUID(), id: generateUUID() }

  describe('when called with valid data', () => {
    it('returns with no errors', () => {
      const result = SecurityCodeValidator({ securityCode: 'aB3xK' }, userVerification)

      expect(result.value).toBeDefined()
      expect(result.error).toBeUndefined()
    })
  })

  describe('when called with invalid data', () => {
    describe('because no security code was entered', () => {
      it('returns with errors', () => {
        const result = SecurityCodeValidator({})

        expect(result.value).toBeDefined()
        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Check the number you have entered is correct')
      })
    })

    describe('because the security code is empty', () => {
      it('returns with errors', () => {
        const result = SecurityCodeValidator({ securityCode: '' })

        expect(result.value).toBeDefined()
        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Check the number you have entered is correct')
      })
    })

    describe('because the security code is not 5 characters', () => {
      it('returns with errors', () => {
        const result = SecurityCodeValidator({ securityCode: 'aB3x' })

        expect(result.value).toBeDefined()
        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Check the number you have entered is correct')
      })
    })

    describe('because the security code did not match a user verification', () => {
      it('returns with errors', () => {
        const result = SecurityCodeValidator({ securityCode: 'aB3xK' }, undefined)

        expect(result.value).toBeDefined()
        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Check the number you have entered is correct')
      })
    })
  })
})
