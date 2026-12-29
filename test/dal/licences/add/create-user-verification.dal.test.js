// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import UserVerificationDocumentModel from 'water-abstraction-engine/models/user-verification-document.model.js'
import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import CreateUserVerificationDal from '../../../../src/dal/licences/add/create-user-verification.dal.js'

describe('Licences - Add - Create User Verification DAL', () => {
  const date = new Date('2026-12-08T10:00:00.000Z')

  let licenceDocumentHeaderId
  let result
  let user

  beforeEach(() => {
    licenceDocumentHeaderId = generateUUID()
    user = { id: generateUUID(), licenceEntityId: generateUUID() }

    vi.useFakeTimers({ now: date, toFake: ['Date'] })
  })

  afterEach(async () => {
    vi.useRealTimers()

    await UserVerificationDocumentModel.query().delete().where('userVerificationId', result.id)
    await UserVerificationModel.query().deleteById(result.id)
  })

  describe('when called', () => {
    it('returns the created user verification', async () => {
      result = await CreateUserVerificationDal(user, licenceDocumentHeaderId, 'AB3cd')

      expect(result).toEqual({
        createdAt: date.toISOString(),
        id: result.id,
        licenceEntityId: user.licenceEntityId,
        userId: user.id,
        verificationCode: 'AB3cd',
        verificationMethod: 'post'
      })
    })

    it('creates the user verification', async () => {
      result = await CreateUserVerificationDal(user, licenceDocumentHeaderId, 'AB3cd')

      const userVerification = await UserVerificationModel.query().findById(result.id)

      expect(userVerification).toEqual({
        companyEntityId: null,
        createdAt: date,
        id: result.id,
        licenceEntityId: user.licenceEntityId,
        userId: user.id,
        verificationCode: 'AB3cd',
        verificationMethod: 'post',
        verifiedAt: null
      })
    })

    it('links the user verification to the licence document header', async () => {
      result = await CreateUserVerificationDal(user, licenceDocumentHeaderId, 'AB3cd')

      const userVerificationDocuments = await UserVerificationDocumentModel.query().where(
        'userVerificationId',
        result.id
      )

      expect(userVerificationDocuments).toEqual([
        {
          licenceDocumentHeaderId,
          userVerificationId: result.id
        }
      ])
    })
  })
})
