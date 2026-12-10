// Test framework
import { describe, expect, it } from 'vitest'

// Thing under test
import SecurityCodePresenter from '../../../../src/presenters/licences/register/security-code.presenter.js'

describe('Licences - Register - Security Code Presenter', () => {
  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = SecurityCodePresenter()

      expect(result).toEqual({
        pageTitle: 'Enter your security code',
        securityCode: null
      })
    })
  })

  describe('when called with a security code', () => {
    it('returns the security code entered', () => {
      const result = SecurityCodePresenter('aB3xK')

      expect(result.securityCode).toEqual('aB3xK')
    })
  })
})
