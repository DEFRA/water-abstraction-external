// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import * as CreateUserVerificationDal from '../../../../src/dal/licences/add/create-user-verification.dal.js'
import * as GenerateSecurityCodeService from '../../../../src/services/licences/add/generate-security-code.service.js'

// Thing under test
import SubmitCheckService from '../../../../src/services/licences/add/submit-check.service.js'

describe('Licences - Add - Submit Check service', () => {
  let auth
  let createUserVerificationStub
  let licenceDocumentHeaderId
  let session
  let userId

  beforeEach(() => {
    licenceDocumentHeaderId = generateUUID()
    userId = generateUUID()

    auth = { credentials: { user: { id: userId } } }

    session = SessionModelStub({ licenceDocumentHeaderId })

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    vi.spyOn(GenerateSecurityCodeService, 'default').mockReturnValue('AB3cd')

    createUserVerificationStub = vi.spyOn(CreateUserVerificationDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('creates the user verification with a new security code', async () => {
      await SubmitCheckService(session.id, auth)

      expect(createUserVerificationStub).toHaveBeenCalledWith(userId, licenceDocumentHeaderId, 'AB3cd')
    })

    it('continues the journey', async () => {
      const result = await SubmitCheckService(session.id, auth)

      expect(result).toEqual({})
    })
  })
})
