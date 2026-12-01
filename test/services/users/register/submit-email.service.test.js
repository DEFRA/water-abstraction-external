// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Things we need to stub
import * as DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as CreateAccountService from '../../../../src/services/users/register/create-account.service.js'

// Thing under test
import SubmitEmailService from '../../../../src/services/users/register/submit-email.service.js'

describe('Users - Register - Submit Email service', () => {
  let createAccountStub
  let deleteSessionStub
  let payload
  let session
  let yarStub

  beforeEach(() => {
    session = SessionModelStub({})

    yarStub = YarStub()

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    createAccountStub = vi.spyOn(CreateAccountService, 'default').mockResolvedValue()
    deleteSessionStub = vi.spyOn(DeleteSessionDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called with a valid payload', () => {
    beforeEach(() => {
      payload = { email: 'Licences@BigFarm.co.uk' }
    })

    it('creates the account for the formatted email address', async () => {
      await SubmitEmailService(session.id, payload, yarStub)

      expect(createAccountStub).toHaveBeenCalledWith('licences@bigfarm.co.uk')
    })

    it('deletes the session', async () => {
      await SubmitEmailService(session.id, payload, yarStub)

      expect(deleteSessionStub).toHaveBeenCalledWith(session.id)
    })

    it('flashes the formatted email address', async () => {
      await SubmitEmailService(session.id, payload, yarStub)

      expect(yarStub.flash).toHaveBeenCalledWith('email', 'licences@bigfarm.co.uk')
    })

    it('redirects to the check email page', async () => {
      const result = await SubmitEmailService(session.id, payload, yarStub)

      expect(result).toEqual({
        redirectUrl: '/ext/users/register/check-email'
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { email: 'big.farm' }
    })

    it('does not create the account', async () => {
      await SubmitEmailService(session.id, payload, yarStub)

      expect(createAccountStub).not.toHaveBeenCalled()
    })

    it('does not delete the session', async () => {
      await SubmitEmailService(session.id, payload, yarStub)

      expect(deleteSessionStub).not.toHaveBeenCalled()
    })

    it('does not flash the email address', async () => {
      await SubmitEmailService(session.id, payload, yarStub)

      expect(yarStub.flash).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitEmailService(session.id, payload, yarStub)

      expect(result).toEqual({
        backLink: {
          href: '/ext/users/register',
          text: 'Back'
        },
        email: 'big.farm',
        error: {
          email: {
            text: 'Enter an email address in the right format, for example, name@example.com'
          },
          errorList: [
            {
              href: '#email',
              text: 'Enter an email address in the right format, for example, name@example.com'
            }
          ]
        },
        pageTitle: 'Create an account'
      })
    })
  })
})
