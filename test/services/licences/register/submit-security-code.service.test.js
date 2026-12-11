// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchLegacyUserVerificationDal from '../../../../src/dal/licences/register/fetch-legacy-user-verification.dal.js'
import * as VerifyLegacyUserVerificationDal from '../../../../src/dal/licences/register/verify-legacy-user-verification.dal.js'

// Thing under test
import SubmitSecurityCodeService from '../../../../src/services/licences/register/submit-security-code.service.js'

describe('Licences - Register - Submit Security Code Service', () => {
  let auth
  let companyEntityId
  let fetchLegacyUserVerificationStub
  let licenceEntityId
  let payload
  let userVerificationId
  let verifyLegacyUserVerificationStub

  beforeEach(() => {
    companyEntityId = generateUUID()
    licenceEntityId = generateUUID()
    userVerificationId = generateUUID()

    auth = { credentials: { user: { id: generateUUID(), licenceEntityId } } }

    fetchLegacyUserVerificationStub = vi
      .spyOn(FetchLegacyUserVerificationDal, 'default')
      .mockResolvedValue({ companyEntityId, id: userVerificationId })
    verifyLegacyUserVerificationStub = vi.spyOn(VerifyLegacyUserVerificationDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }
    })

    it('fetches the legacy user verification for the security code', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(fetchLegacyUserVerificationStub).toHaveBeenCalledWith(licenceEntityId, 'aB3xK')
    })

    it('verifies the legacy user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(verifyLegacyUserVerificationStub).toHaveBeenCalledWith(userVerificationId, companyEntityId)
    })

    it('continues the journey', async () => {
      const result = await SubmitSecurityCodeService(payload, auth)

      expect(result).toEqual({})
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3x' }
    })

    it('does not verify a legacy user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(verifyLegacyUserVerificationStub).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitSecurityCodeService(payload, auth)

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
