// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FindUserVerificationService from '../../../../src/services/licences/register/find-user-verification.service.js'
import * as ProcessUserVerificationService from '../../../../src/services/licences/register/process-user-verification.service.js'

// Thing under test
import SubmitSecurityCodeService from '../../../../src/services/licences/register/submit-security-code.service.js'

describe('Licences - Register - Submit Security Code Service', () => {
  let auth
  let fetchUserVerificationStub
  let payload
  let user
  let userVerification
  let registerLicenceStub

  beforeEach(() => {
    userVerification = { companyEntityId: generateUUID(), id: generateUUID() }

    user = { id: generateUUID(), licenceEntityId: generateUUID() }

    auth = { credentials: { user } }

    fetchUserVerificationStub = vi.spyOn(FindUserVerificationService, 'default').mockResolvedValue(userVerification)
    registerLicenceStub = vi.spyOn(ProcessUserVerificationService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }
    })

    it('fetches the user verification for the security code', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(fetchUserVerificationStub).toHaveBeenCalledWith(user, 'aB3xK')
    })

    it('verifies the user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(registerLicenceStub).toHaveBeenCalledWith(userVerification, user.id)
    })

    it('continues the journey', async () => {
      const result = await SubmitSecurityCodeService(payload, auth)

      expect(result).toEqual({})
    })
  })

  describe('when there is no user verification for the security code', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }

      fetchUserVerificationStub.mockResolvedValue(undefined)
    })

    it('does not verify a user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(registerLicenceStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitSecurityCodeService(payload, auth)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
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
        securityCode: 'aB3xK'
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3x' }
    })

    it('does not verify a user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(registerLicenceStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitSecurityCodeService(payload, auth)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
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
