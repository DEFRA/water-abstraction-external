// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import NewEmailValidator from '../../../../src/validators/users/change-email/new-email.validator.js'

describe('Users - Change Email - New Email Validator', () => {
  const currentEmail = 'current@example.com'

  describe('when valid data is provided', () => {
    it('confirms the data is valid', () => {
      const result = NewEmailValidator({ confirmEmail: 'new@example.com', email: 'new@example.com' }, currentEmail)

      expect(result.value).toEqual({ confirmEmail: 'new@example.com', email: 'new@example.com' })
      expect(result.error).toBeUndefined()
    })
  })

  describe('when invalid data is provided', () => {
    describe('because no email addresses were entered', () => {
      it('fails validation', () => {
        const result = NewEmailValidator({}, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Enter your new email address')
        expect(result.error.details[0].path[0]).toEqual('email')
      })
    })

    describe('because empty email addresses were entered', () => {
      it('fails validation', () => {
        const result = NewEmailValidator({ confirmEmail: '', email: '' }, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Enter your new email address')
        expect(result.error.details[0].path[0]).toEqual('email')
      })
    })

    describe('because the email address is not valid', () => {
      it('fails validation', () => {
        const result = NewEmailValidator({ confirmEmail: 'new', email: 'new' }, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Enter an email address, like name@example.com')
        expect(result.error.details[0].path[0]).toEqual('email')
      })
    })

    describe("because the email address is the user's current one", () => {
      it('fails validation', () => {
        const result = NewEmailValidator({ confirmEmail: currentEmail, email: currentEmail }, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Enter a different email address to your current one')
        expect(result.error.details[0].path[0]).toEqual('email')
      })
    })

    describe("because the email address is the user's current one in a different case", () => {
      it('fails validation', () => {
        const result = NewEmailValidator(
          { confirmEmail: 'CURRENT@example.com', email: 'CURRENT@example.com' },
          currentEmail
        )

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Enter a different email address to your current one')
        expect(result.error.details[0].path[0]).toEqual('email')
      })
    })

    describe('because the email address was not confirmed', () => {
      it('fails validation', () => {
        const result = NewEmailValidator({ email: 'new@example.com' }, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Confirm your new email address')
        expect(result.error.details[0].path[0]).toEqual('confirmEmail')
      })
    })

    describe('because the confirmed email address is empty', () => {
      it('fails validation', () => {
        const result = NewEmailValidator({ confirmEmail: '', email: 'new@example.com' }, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Confirm your new email address')
        expect(result.error.details[0].path[0]).toEqual('confirmEmail')
      })
    })

    describe('because the email addresses do not match', () => {
      it('fails validation', () => {
        const result = NewEmailValidator({ confirmEmail: 'other@example.com', email: 'new@example.com' }, currentEmail)

        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('Confirm your new email address')
        expect(result.error.details[0].path[0]).toEqual('confirmEmail')
      })
    })
  })
})
