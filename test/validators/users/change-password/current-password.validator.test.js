// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import CurrentPasswordValidator from '../../../../src/validators/users/change-password/current-password.validator.js'

describe('Users - Change Password - Current Password Validator', () => {
  describe('when valid data is provided', () => {
    it('confirms the data is valid', () => {
      const result = CurrentPasswordValidator({ password: 'Password1!' }, true)

      expect(result.value).toEqual({ password: 'Password1!' })
      expect(result.error).toBeUndefined()
    })
  })

  describe('when invalid data is provided', () => {
    describe('because no password was entered', () => {
      it('fails validation', () => {
        const result = CurrentPasswordValidator({})

        expect(result.error.details[0].message).toEqual('Enter your password')
        expect(result.error.details[0].path[0]).toEqual('password')
      })
    })

    describe('because an empty password was entered', () => {
      it('fails validation', () => {
        const result = CurrentPasswordValidator({ password: '' })

        expect(result.error.details[0].message).toEqual('Enter your password')
        expect(result.error.details[0].path[0]).toEqual('password')
      })
    })

    describe('because the password is too short', () => {
      it('fails validation', () => {
        const result = CurrentPasswordValidator({ password: 'Pass1!' })

        expect(result.error.details[0].message).toEqual('Check your password')
        expect(result.error.details[0].path[0]).toEqual('password')
      })
    })

    describe('because the password has no uppercase character', () => {
      it('fails validation', () => {
        const result = CurrentPasswordValidator({ password: 'password1!' })

        expect(result.error.details[0].message).toEqual('Check your password')
        expect(result.error.details[0].path[0]).toEqual('password')
      })
    })

    describe('because the password has no symbol', () => {
      it('fails validation', () => {
        const result = CurrentPasswordValidator({ password: 'Password1' })

        expect(result.error.details[0].message).toEqual('Check your password')
        expect(result.error.details[0].path[0]).toEqual('password')
      })
    })

    describe("because the password does not match the one saved against the user's account", () => {
      it('fails validation', () => {
        const result = CurrentPasswordValidator({ password: 'Password1!' }, false)

        expect(result.error.details[0].message).toEqual('Check your password')
        expect(result.error.details[0].path[0]).toEqual('password')
      })
    })
  })
})
