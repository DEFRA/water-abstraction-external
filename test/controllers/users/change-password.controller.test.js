// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'
import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as InitiateSessionService from '../../../src/services/users/change-password/initiate-session.service.js'
import * as SubmitCurrentPasswordService from '../../../src/services/users/change-password/submit-current-password.service.js'
import * as SubmitNewPasswordService from '../../../src/services/users/change-password/submit-new-password.service.js'
import * as ViewCurrentPasswordService from '../../../src/services/users/change-password/view-current-password.service.js'
import * as ViewLockedService from '../../../src/services/users/change-password/view-locked.service.js'
import * as ViewNewPasswordService from '../../../src/services/users/change-password/view-new-password.service.js'
import * as ViewSuccessService from '../../../src/services/users/change-password/view-success.service.js'

// For running our service
import { init } from '../../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

describe('Users - Change password controller', () => {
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

  describe('/users/change-password/setup', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions('/users/change-password/setup')

        vi.spyOn(InitiateSessionService, 'default').mockResolvedValue({ id: sessionId })
      })

      it('redirects to the "current-password" page', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
        expect(response.headers.location).toEqual(`/ext/users/change-password/${sessionId}/current-password`)
      })
    })
  })

  describe('/users/change-password/{sessionId}/current-password', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/users/change-password/${sessionId}/current-password`)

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
        options = postRequestOptions(`/users/change-password/${sessionId}/current-password`, {}, ['user'])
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

  describe('/users/change-password/{sessionId}/new-password', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions(`/users/change-password/${sessionId}/new-password`)

        vi.spyOn(ViewNewPasswordService, 'default').mockResolvedValue({
          backLink: { href: '', text: 'Back' },
          pageTitle: 'Change your password'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Change your password')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions(`/users/change-password/${sessionId}/new-password`, {}, ['user'])
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitNewPasswordService, 'default').mockResolvedValue({})
        })

        it('redirects to the next page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual('/ext/users/change-password/success')
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitNewPasswordService, 'default').mockResolvedValue({
            backLink: { href: '', text: 'Back' },
            error: {
              errorList: [{ href: '#password', text: 'Error message' }],
              password: { text: 'Error message' }
            },
            pageTitle: 'Change your password'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Change your password')
          expect(response.payload).toContain('There is a problem')
        })
      })
    })
  })

  describe('/users/change-password/locked', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions('/users/change-password/locked')

        vi.spyOn(ViewLockedService, 'default').mockReturnValue({
          licencesLink: '/licences',
          pageTitle: 'Try again later'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Try again later')
      })
    })
  })

  describe('/users/change-password/success', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = _getRequestOptions('/users/change-password/success')

        vi.spyOn(ViewSuccessService, 'default').mockReturnValue({
          licencesLink: '/licences',
          pageTitle: 'Your password has been changed'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Your password has been changed')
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
