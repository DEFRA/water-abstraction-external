// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserVerificationsDal from '../../../../src/dal/licences/register/fetch-user-verifications.dal.js'
import * as VerifyUserVerificationDal from '../../../../src/dal/licences/register/verify-user-verification.dal.js'

// Thing under test
import SubmitSecurityCodeService from '../../../../src/services/licences/register/submit-security-code.service.js'

describe('Licences - Register - Submit Security Code Service', () => {
  let auth
  let companyEntityId
  let fetchUserVerificationsStub
  let licenceEntityId
  let payload
  let userId
  let userVerificationId
  let verifyUserVerificationStub

  beforeEach(() => {
    companyEntityId = generateUUID()
    licenceEntityId = generateUUID()
    userId = generateUUID()
    userVerificationId = generateUUID()

    auth = { credentials: { user: { id: userId, licenceEntityId } } }

    fetchUserVerificationsStub = vi
      .spyOn(FetchUserVerificationsDal, 'default')
      .mockResolvedValue([{ companyEntityId, id: userVerificationId, licenceEntityId, userId: null }])
    verifyUserVerificationStub = vi.spyOn(VerifyUserVerificationDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }
    })

    it('fetches the user verifications for the security code', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(fetchUserVerificationsStub).toHaveBeenCalledWith('aB3xK')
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

  describe('when the user verification has the user ID', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }

      fetchUserVerificationsStub.mockResolvedValue([
        { companyEntityId, id: userVerificationId, licenceEntityId: generateUUID(), userId }
      ])
    })

    it('verifies the user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(verifyUserVerificationStub).toHaveBeenCalledWith(userVerificationId, companyEntityId)
    })
  })

  describe('when there is a user verification with the user ID and a legacy one for the user', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }

      fetchUserVerificationsStub.mockResolvedValue([
        { companyEntityId, id: userVerificationId, licenceEntityId, userId },
        { companyEntityId: generateUUID(), id: generateUUID(), licenceEntityId, userId: null }
      ])
    })

    it('verifies the user verification with the user ID', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(verifyUserVerificationStub).toHaveBeenCalledWith(userVerificationId, companyEntityId)
    })
  })

  describe('when the user verifications for the security code belong to other users', () => {
    beforeEach(() => {
      payload = { securityCode: 'aB3xK' }

      fetchUserVerificationsStub.mockResolvedValue([
        { companyEntityId, id: generateUUID(), licenceEntityId, userId: generateUUID() },
        { companyEntityId, id: generateUUID(), licenceEntityId: generateUUID(), userId: null }
      ])
    })

    it('does not verify a user verification', async () => {
      await SubmitSecurityCodeService(payload, auth)

      expect(verifyUserVerificationStub).not.toHaveBeenCalled()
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
