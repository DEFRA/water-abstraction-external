// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import SubmitSecurityCodeService from '../../../../src/services/licences/register/submit-security-code.service.js'

describe('Licences - Register - Submit Security Code Service', () => {
  let payload

  describe('when called', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }
    })

    it('continues the journey', async () => {
      const result = await SubmitSecurityCodeService(payload)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3x' }
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitSecurityCodeService(payload)

      expect(result).toEqual({
        error: {
          errorList: [
            {
              href: '#securityCode',
              text: 'Check the number you have entered is correct'
            }
          ],
          securityCode: {
            text: 'Check the number you have entered is correct'
          }
        },
        pageTitle: 'Enter your security code',
        securityCode: 'aB3x'
      })
    })
  })
})
