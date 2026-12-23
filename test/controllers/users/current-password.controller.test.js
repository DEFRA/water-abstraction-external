// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'
import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as SubmitCurrentPasswordService from '../../../src/services/users/submit-current-password.service.js'
import * as ViewCurrentPasswordService from '../../../src/services/users/view-current-password.service.js'

// For running our service
import { init } from '../../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

describe('Users - Current password controller', () => {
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

  describe('/users/current-password/{sessionId}', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/users/current-password/${sessionId}`)

        vi.spyOn(ViewCurrentPasswordService, 'default').mockResolvedValue({
          backLink: { href: '', text: 'Back' },
          pageTitle: 'Enter your current password'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Enter your current password')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/users/current-password/${sessionId}`, {}, ['user'])
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitCurrentPasswordService, 'default').mockResolvedValue({
            redirectUrl: `/ext/users/change-password/${sessionId}/new-password`
          })
        })

        it('redirects to the next page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/ext/users/change-password/${sessionId}/new-password`)
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitCurrentPasswordService, 'default').mockResolvedValue({
            backLink: { href: '', text: 'Back' },
            error: {
              errorList: [{ href: '#password', text: 'Error message' }],
              password: { text: 'Error message' }
            },
            pageTitle: 'Enter your current password'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Enter your current password')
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
