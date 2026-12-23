// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'
import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as InitiateSessionService from '../../../src/services/users/change-email/initiate-session.service.js'
import * as SubmitNewEmailService from '../../../src/services/users/change-email/submit-new-email.service.js'
import * as ViewNewEmailService from '../../../src/services/users/change-email/view-new-email.service.js'

// For running our service
import { init } from '../../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

describe('Users - Change email controller', () => {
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

  describe('/users/change-email/setup', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions('/users/change-email/setup')

        vi.spyOn(InitiateSessionService, 'default').mockResolvedValue({ id: sessionId })
      })

      it('redirects to the "current-password" page', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
        expect(response.headers.location).toEqual(`/ext/users/current-password/${sessionId}`)
      })
    })
  })

  describe('/users/change-email/{sessionId}/new-email', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/users/change-email/${sessionId}/new-email`)

        vi.spyOn(ViewNewEmailService, 'default').mockResolvedValue({
          backLink: { href: '', text: 'Back' },
          pageTitle: 'Change your email address'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Change your email address')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/users/change-email/${sessionId}/new-email`, {}, ['user'])
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitNewEmailService, 'default').mockResolvedValue({})
        })

        it('redirects to the next page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/ext/users/change-email/${sessionId}/verify-email`)
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitNewEmailService, 'default').mockResolvedValue({
            backLink: { href: '', text: 'Back' },
            error: {
              email: { text: 'Error message' },
              errorList: [{ href: '#email', text: 'Error message' }]
            },
            pageTitle: 'Change your email address'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Change your email address')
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
