// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import SubmitChangePasswordService from '../../../../src/services/users/reset-password/submit-change-password.service.js'

describe('Users - Reset Password - Change Password Service', () => {
  let payload
  let resetGuid

  beforeEach(() => {
    resetGuid = generateUUID()
    payload = { placeholder: 'change me' }
  })

  describe('when called', () => {
    it('continues the journey', () => {
      const result = SubmitChangePasswordService(resetGuid, payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', () => {
      const result = SubmitChangePasswordService(resetGuid, payload)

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
