// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import FaoValidator from '../../../../src/validators/licences/add/fao.validator.js'

describe('Licences - Add - Fao Validator', () => {
  let payload

  beforeEach(() => {
    payload = { fao: 'Accounts' }
  })

  describe('when called with valid data', () => {
    it('returns with no errors', () => {
      const result = FaoValidator(payload)

      expect(result.value).toEqual({ fao: 'Accounts' })
      expect(result.error).toBeUndefined()
    })

    describe('and the name or department is 32 characters long', () => {
      beforeEach(() => {
        payload = { fao: 'A name and department of 32 char' }
      })

      it('returns with no errors', () => {
        const result = FaoValidator(payload)

        expect(result.value).toEqual({ fao: 'A name and department of 32 char' })
        expect(result.error).toBeUndefined()
      })
    })

    describe('and the name or department is not present', () => {
      beforeEach(() => {
        payload = {}
      })

      it('returns with no errors', () => {
        const result = FaoValidator(payload)

        expect(result.value).toEqual({})
        expect(result.error).toBeUndefined()
      })
    })
  })

  describe('when called with invalid data', () => {
    describe('because the name or department is more than 32 characters long', () => {
      beforeEach(() => {
        payload = { fao: 'A name and department of 33 chars' }
      })

      it('returns with errors', () => {
        const result = FaoValidator(payload)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Name and/or department must be 32 characters or less')
      })
    })

    describe('because the name or department starts with an invalid character', () => {
      beforeEach(() => {
        payload = { fao: '@ Accounting Department' }
      })

      it('returns with errors', () => {
        const result = FaoValidator(payload)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Name and/or department cannot start with a special character')
      })
    })
  })
})
