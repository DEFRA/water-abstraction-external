// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import SubmitResendEmailService from '../../../../src/services/users/register/submit-resend-email.service.js'

describe('Users - Register - Resend Email Service', () => {
  let payload

  beforeEach(() => {
    payload = { placeholder: 'change me' }
  })

  describe('when called', () => {
    it('continues the journey', () => {
      const result = SubmitResendEmailService(payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', () => {
      const result = SubmitResendEmailService(payload)

      expect(result).toEqual({
        backLink: {
          href: '',
          text: 'Back'
        },
        error: {
          errorList: [
            {
              href: '#placeholder',
              text: '"placeholder" is required'
            }
          ],
          placeholder: {
            text: '"placeholder" is required'
          }
        },
        pageTitle: ''
      })
    })
  })
})
