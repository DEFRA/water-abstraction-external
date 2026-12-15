// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import SubmitCurrentPasswordService from '../../../../src/services/users/change-password/submit-current-password.service.js'

describe('Users - Change Password - Submit Current Password Service', () => {
  let payload

  describe('when called', () => {
    beforeEach(() => {
      payload = { placeholder: 'change me' }
    })

    it('continues the journey', async () => {
      const result = await SubmitCurrentPasswordService(payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitCurrentPasswordService(payload)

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
