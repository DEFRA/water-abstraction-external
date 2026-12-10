// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'
import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'

// Things we need to stub
import * as SubmitSecurityCodeService from '../../../src/services/licences/register/submit-security-code.service.js'
import * as ViewSecurityCodeService from '../../../src/services/licences/register/view-security-code.service.js'

// For running our service
import { init } from '../../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

describe('Licences - Register controller', () => {
  let options
  let server

  // Create server before running the tests
  beforeAll(async () => {
    server = await init()
  })

  beforeEach(async () => {
    // We silence any calls to server.logger made in the plugin to try and keep the test output as clean as possible
    LoggerStub(server.logger)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server.stop()
  })

  describe('/licences/register/security-code', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions('/licences/register/security-code')

        vi.spyOn(ViewSecurityCodeService, 'default').mockResolvedValue({
          pageTitle: 'Enter your security code'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Enter your security code')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions('/licences/register/security-code', {}, ['user'])
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitSecurityCodeService, 'default').mockResolvedValue({})
        })

        it('redirects to the "licences" page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual('/licences')
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitSecurityCodeService, 'default').mockResolvedValue({
            error: {
              errorList: [{ href: '#securityCode', text: 'Check the number you have entered is correct' }],
              securityCode: { text: 'Check the number you have entered is correct' }
            },
            pageTitle: 'Enter your security code'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Enter your security code')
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
