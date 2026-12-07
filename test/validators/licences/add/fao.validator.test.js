// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import FaoValidator from '../../../../src/validators/licences/add/fao.validator.js'

describe('Licences - Add - Fao Validator', () => {
  let payload

  beforeEach(() => {
    payload = { placeholder: '' }
  })

  describe('when called with valid data', () => {
    it('returns with no errors', () => {
      const result = FaoValidator(payload)

      expect(result.value).toBeDefined()
      expect(result.error).toBeUndefined()
    })
  })

  describe('when called with invalid data', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns with errors', () => {
      const result = FaoValidator(payload)

      expect(result.value).toBeDefined()
      expect(result.error).toBeDefined()
      expect(result.error.details[0].message).toEqual('"placeholder" is required')
    })
  })
})
