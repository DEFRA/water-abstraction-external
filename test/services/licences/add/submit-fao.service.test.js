// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitFaoService from '../../../../src/services/licences/add/submit-fao.service.js'

describe('Licences - Add - Submit Fao Service', () => {
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = { fao: ' Accounts department ' }
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the trimmed name or department to the session', async () => {
      await SubmitFaoService(session.id, payload)

      expect(session.fao).toEqual('Accounts department')
      expect(session.$update).toHaveBeenCalled()
    })

    it('returns the redirect URL for the "check" page', async () => {
      const result = await SubmitFaoService(session.id, payload)

      expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
    })

    describe('and the name or department is 32 characters long once trimmed', () => {
      beforeEach(() => {
        payload = { fao: '  A name and department of 32 char  ' }
      })

      it('saves the trimmed name or department to the session', async () => {
        await SubmitFaoService(session.id, payload)

        expect(session.fao).toEqual('A name and department of 32 char')
        expect(session.$update).toHaveBeenCalled()
      })

      it('returns the redirect URL for the "check" page', async () => {
        const result = await SubmitFaoService(session.id, payload)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
      })
    })

    describe('and only spaces were entered', () => {
      beforeEach(() => {
        payload = { fao: '   ' }
      })

      it('saves null to the session', async () => {
        await SubmitFaoService(session.id, payload)

        expect(session.fao).toBeNull()
        expect(session.$update).toHaveBeenCalled()
      })
    })

    describe('and nothing was entered', () => {
      beforeEach(() => {
        payload = { fao: '' }
      })

      it('saves null to the session', async () => {
        await SubmitFaoService(session.id, payload)

        expect(session.fao).toBeNull()
        expect(session.$update).toHaveBeenCalled()
      })

      it('returns the redirect URL for the "check" page', async () => {
        const result = await SubmitFaoService(session.id, payload)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { fao: 'A name and department that is too long' }
    })

    it('does not save the session', async () => {
      await SubmitFaoService(session.id, payload)

      expect(session.$update).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitFaoService(session.id, payload)

      expect(result).toEqual({
        backLink: {
          href: `/ext/licences/add/${session.id}/licence-number`,
          text: 'Back'
        },
        error: {
          errorList: [{ href: '#fao', text: 'Name and/or department must be 32 characters or less' }],
          fao: { text: 'Name and/or department must be 32 characters or less' }
        },
        fao: 'A name and department that is too long',
        pageTitle: 'Tell us if you want the security code marked for someone’s attention'
      })
    })
  })
})
