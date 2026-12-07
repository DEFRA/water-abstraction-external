// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'
import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as InitiateSessionService from '../../../src/services/licences/add/initiate-session.service.js'
import * as SubmitCancelService from '../../../src/services/licences/add/submit-cancel.service.js'
import * as SubmitCheckService from '../../../src/services/licences/add/submit-check.service.js'
import * as SubmitFaoService from '../../../src/services/licences/add/submit-fao.service.js'
import * as SubmitLicenceNumberService from '../../../src/services/licences/add/submit-licence-number.service.js'
import * as ViewCancelService from '../../../src/services/licences/add/view-cancel.service.js'
import * as ViewCheckService from '../../../src/services/licences/add/view-check.service.js'
import * as ViewFaoService from '../../../src/services/licences/add/view-fao.service.js'
import * as ViewLetterSentService from '../../../src/services/licences/add/view-letter-sent.service.js'
import * as ViewLicenceNumberService from '../../../src/services/licences/add/view-licence-number.service.js'

// For running our service
import { init } from '../../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

describe('Licences - Add controller', () => {
  let options
  let server
  let sessionId

  // Create server before running the tests
  beforeAll(async () => {
    server = await init()
  })

  beforeEach(async () => {
    sessionId = generateUUID()

    // We silence any calls to server.logger made in the plugin to try and keep the test output as clean as possible
    LoggerStub(server.logger)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server.stop()
  })

  describe('/licences/add/setup', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions('/licences/add/setup')

        vi.spyOn(InitiateSessionService, 'default').mockResolvedValue({ id: sessionId })
      })

      it('redirects to the "licence-number" page', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
        expect(response.headers.location).toEqual(`/ext/licences/add/${sessionId}/licence-number`)
      })
    })
  })

  describe('/licences/add/letter-sent/{notificationId}', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/licences/add/letter-sent/${generateUUID()}`)

        vi.spyOn(ViewLetterSentService, 'default').mockResolvedValue({
          address: ['Example Trading Ltd', 'ENVIRONMENT AGENCY', 'BS1 5AH'],
          links: { addAnotherLicence: '/ext/licences/add/setup' },
          pageTitle: 'We are sending you a letter'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('We are sending you a letter')
      })
    })
  })

  describe('/licences/add/{sessionId}/cancel', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/licences/add/${sessionId}/cancel`)

        vi.spyOn(ViewCancelService, 'default').mockResolvedValue({
          backLink: { href: `/ext/licences/add/${sessionId}/check`, text: 'Back' },
          licenceRef: '01/123',
          pageTitle: 'You are about to cancel adding this licence'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('You are about to cancel adding this licence')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/licences/add/${sessionId}/cancel`, {}, ['user'])

        vi.spyOn(SubmitCancelService, 'default').mockResolvedValue({ redirectUrl: '/licences' })
      })

      it('redirects to the "licences" page', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
        expect(response.headers.location).toEqual('/licences')
      })
    })
  })

  describe('/licences/add/{sessionId}/check', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/licences/add/${sessionId}/check`)

        vi.spyOn(ViewCheckService, 'default').mockResolvedValue({
          pageTitle: 'Check your answers'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Check your answers')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/licences/add/${sessionId}/check`, {}, ['user'])

        vi.spyOn(SubmitCheckService, 'default').mockResolvedValue({
          redirectUrl: `/ext/licences/add/${sessionId}/confirmation`
        })
      })

      it('redirects to the next page', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
        expect(response.headers.location).toEqual(`/ext/licences/add/${sessionId}/confirmation`)
      })
    })
  })

  describe('/licences/add/{sessionId}/fao', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/licences/add/${sessionId}/fao`)

        vi.spyOn(ViewFaoService, 'default').mockResolvedValue({
          backLink: { href: `/ext/licences/add/${sessionId}/licence-number`, text: 'Back' },
          pageTitle: 'Tell us if you want the security code marked for someone’s attention'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Tell us if you want the security code marked for someone’s attention')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/licences/add/${sessionId}/fao`, {}, ['user'])
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitFaoService, 'default').mockResolvedValue({
            redirectUrl: `/ext/licences/add/${sessionId}/check`
          })
        })

        it('redirects to the next page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/ext/licences/add/${sessionId}/check`)
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitFaoService, 'default').mockResolvedValue({
            backLink: { href: `/ext/licences/add/${sessionId}/licence-number`, text: 'Back' },
            error: {
              errorList: [{ href: '#fao', text: 'Error message' }],
              fao: { text: 'Error message' }
            },
            pageTitle: 'Tell us if you want the security code marked for someone’s attention'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Tell us if you want the security code marked for someone’s attention')
          expect(response.payload).toContain('There is a problem')
        })
      })
    })
  })

  describe('/licences/add/{sessionId}/licence-number', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/licences/add/${sessionId}/licence-number`)

        vi.spyOn(ViewLicenceNumberService, 'default').mockResolvedValue({
          backLink: { href: '/licences', text: 'Back' },
          pageTitle: 'Add a licence'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Add a licence')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/licences/add/${sessionId}/licence-number`, {}, ['user'])
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitLicenceNumberService, 'default').mockResolvedValue({
            redirectUrl: `/ext/licences/add/${sessionId}/fao`
          })
        })

        it('redirects to the next page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/ext/licences/add/${sessionId}/fao`)
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitLicenceNumberService, 'default').mockResolvedValue({
            backLink: { href: '/licences', text: 'Back' },
            error: {
              errorList: [{ href: '#licenceRef', text: 'Enter a licence number' }],
              licenceRef: { text: 'Enter a licence number' }
            },
            pageTitle: 'Add a licence'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Add a licence')
          expect(response.payload).toContain('There is a problem')
        })
      })
    })
  })
})

function _getRequestOptions(url) {
  return {
    auth: {
      credentials: {
        permission: { manageAccess: false, manageReturns: false },
        scope: ['user']
      },
      strategy: 'session'
    },
    method: 'GET',
    url
  }
}
