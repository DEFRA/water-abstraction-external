// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserVerificationService from '../../../../src/services/licences/register/fetch-user-verification.service.js'
import * as VerifyUserVerificationDal from '../../../../src/dal/licences/register/verify-user-verification.dal.js'

// Thing under test
import SubmitSecurityCodeService from '../../../../src/services/licences/register/submit-security-code.service.js'

describe('Licences - Register - Submit Security Code Service', () => {
  let auth
  let companyEntityId
  let fetchUserVerificationStub
  let payload
  let user
  let userVerificationId
  let verifyUserVerificationStub

  beforeEach(() => {
    companyEntityId = generateUUID()
    userVerificationId = generateUUID()

    user = { id: generateUUID(), licenceEntityId: generateUUID() }

    auth = { credentials: { user } }

    fetchUserVerificationStub = vi
      .spyOn(FetchUserVerificationService, 'default')
      .mockResolvedValue({ companyEntityId, id: userVerificationId })
    verifyUserVerificationStub = vi.spyOn(VerifyUserVerificationDal, 'default').mockResolvedValue()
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

      expect(verifyUserVerificationStub).toHaveBeenCalledWith(userVerificationId, companyEntityId)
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

      expect(verifyUserVerificationStub).not.toHaveBeenCalled()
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

      expect(verifyUserVerificationStub).not.toHaveBeenCalled()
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
