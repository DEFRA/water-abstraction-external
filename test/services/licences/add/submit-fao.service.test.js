// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitFaoService from '../../../../src/services/licences/add/submit-fao.service.js'

describe('Licences - Add - Submit Fao Service', () => {
  let payload
  let session
  let sessionData
  let yarStub

  beforeEach(() => {
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)

    yarStub = YarStub()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    describe('and a value was entered', () => {
      beforeEach(() => {
        payload = { fao: 'Accounts department' }
      })

      it('saves the name or department to the session', async () => {
        await SubmitFaoService(session.id, payload, yarStub)

        expect(session.fao).toEqual('Accounts department')
        expect(session.$update).toHaveBeenCalled()
      })

      it('returns the redirect URL for the "check" page', async () => {
        const result = await SubmitFaoService(session.id, payload, yarStub)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
      })
    })

    describe('and nothing was entered', () => {
      beforeEach(() => {
        payload = {}
      })

      it('saves null to the session', async () => {
        await SubmitFaoService(session.id, payload, yarStub)

        expect(session.fao).toBeNull()
        expect(session.$update).toHaveBeenCalled()
      })

      it('returns the redirect URL for the "check" page', async () => {
        const result = await SubmitFaoService(session.id, payload, yarStub)

        expect(result).toEqual({ redirectUrl: `/ext/licences/add/${session.id}/check` })
      })
    })

    describe('and the check page', () => {
      describe('has not been visited', () => {
        beforeEach(() => {
          session.checkPageVisited = false
          session.fao = 'Accounts department'
          payload = { fao: 'Permitting department' }
        })

        it('does not set a notification', async () => {
          await SubmitFaoService(session.id, payload, yarStub)

          expect(yarStub.flash).not.toHaveBeenCalled()
        })
      })

      describe('has been visited', () => {
        describe('and no value was previously entered', () => {
          beforeEach(() => {
            // NOTE: When submitted we always add an FAO property to the session, but set it to null if no FAO is set
            session.checkPageVisited = true
            session.fao = null
          })

          describe('and the FAO is left empty', () => {
            beforeEach(() => {
              payload = {}
            })

            it('does not set a notification', async () => {
              await SubmitFaoService(session.id, payload, yarStub)

              expect(yarStub.flash).not.toHaveBeenCalled()
            })
          })

          describe('and an FAO is entered', () => {
            beforeEach(() => {
              payload = { fao: 'Accounts department' }
            })

            it('sets a notification', async () => {
              await SubmitFaoService(session.id, payload, yarStub)

              const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

              expect(flashType).toEqual('notification')
              expect(bannerMessage).toEqual({ text: 'Marked for the attention of updated', titleText: 'Updated' })
            })
          })
        })

        describe('and a value was previously entered', () => {
          beforeEach(() => {
            session.checkPageVisited = true
            session.fao = 'Accounts department'
          })

          describe('and the FAO is left empty', () => {
            beforeEach(() => {
              payload = {}
            })

            it('sets a notification', async () => {
              await SubmitFaoService(session.id, payload, yarStub)

              const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

              expect(flashType).toEqual('notification')
              expect(bannerMessage).toEqual({ text: 'Marked for the attention of updated', titleText: 'Updated' })
            })
          })

          describe('and the FAO is unchanged', () => {
            beforeEach(() => {
              payload = { fao: 'Accounts department' }
            })

            it('does not set a notification', async () => {
              await SubmitFaoService(session.id, payload, yarStub)

              expect(yarStub.flash).not.toHaveBeenCalled()
            })
          })

          describe('and the FAO is changed', () => {
            beforeEach(() => {
              payload = { fao: 'Permitting department' }
            })

            it('sets a notification', async () => {
              await SubmitFaoService(session.id, payload, yarStub)

              const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

              expect(flashType).toEqual('notification')
              expect(bannerMessage).toEqual({ text: 'Marked for the attention of updated', titleText: 'Updated' })
            })
          })
        })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = { fao: 'A name and department that is too long' }
    })

    it('does not save the session', async () => {
      await SubmitFaoService(session.id, payload, yarStub)

      expect(session.$update).not.toHaveBeenCalled()
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitFaoService(session.id, payload, yarStub)

      expect(result).toEqual({
        activeNavBar: 'manage-access',
        backLink: {
          href: `/ext/licences/add/${session.id}/licence-number`,
          text: 'Back'
        },
        error: {
          errorList: [{ href: '#fao', text: 'Name and/or department must be 32 characters or less' }],
          fao: { text: 'Name and/or department must be 32 characters or less' }
        },
        fao: 'A name and department that is too long',
        pageTitle: "Tell us if you want the security code marked for someone's attention"
      })
    })
  })
})
