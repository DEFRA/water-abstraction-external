// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'
import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as InitiateChangePasswordSessionService from '../../../src/services/users/reset-password/initiate-change-password-session.service.js'
import * as SubmitChangePasswordService from '../../../src/services/users/reset-password/submit-change-password.service.js'
import * as SubmitEmailService from '../../../src/services/users/reset-password/submit-email.service.js'
import * as ViewChangePasswordService from '../../../src/services/users/reset-password/view-change-password.service.js'
import * as ViewCheckEmailService from '../../../src/services/users/reset-password/view-check-email.service.js'
import * as ViewEmailService from '../../../src/services/users/reset-password/view-email.service.js'

// For running our service
import { init } from '../../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

describe('Users - Reset password controller', () => {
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

  describe('/users/reset-password/email', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = {
          method: 'GET',
          url: '/users/reset-password/email'
        }

        vi.spyOn(ViewEmailService, 'default').mockReturnValue({
          email: null,
          pageTitle: 'Reset your password'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Reset your password')
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        options = postRequestOptions('/users/reset-password/email', {}, null)
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitEmailService, 'default').mockReturnValue({
            redirectUrl: '/ext/users/reset-password/check-email'
          })
        })

        it('redirects to the next page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual('/ext/users/reset-password/check-email')
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitEmailService, 'default').mockReturnValue({
            email: 'big.farm',
            error: {
              email: { text: 'Enter an email address in the right format, for example, name@example.com' },
              errorList: [
                { href: '#email', text: 'Enter an email address in the right format, for example, name@example.com' }
              ]
            },
            pageTitle: 'Reset your password'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Reset your password')
          expect(response.payload).toContain(
            'Enter an email address in the right format, for example, name@example.com'
          )
        })
      })
    })
  })

  describe('/users/reset-password/check-email', () => {
    describe('GET', () => {
      beforeEach(() => {
        options = {
          method: 'GET',
          url: '/users/reset-password/check-email'
        }

        vi.spyOn(ViewCheckEmailService, 'default').mockReturnValue({
          pageTitle: 'Check your email',
          resetPasswordLink: '/ext/users/reset-password/email'
        })
      })

      it('returns the page successfully', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_OK)
        expect(response.payload).toContain('Check your email')
        expect(response.payload).toContain('Has the email not arrived?')
      })
    })
  })

  describe('/users/reset-password/setup/change-password/{resetGuid}', () => {
    describe('GET', () => {
      let resetGuid
      let sessionId

      beforeEach(() => {
        resetGuid = generateUUID()
        sessionId = generateUUID()

        options = {
          method: 'GET',
          url: `/users/reset-password/setup/change-password/${resetGuid}`
        }

        vi.spyOn(InitiateChangePasswordSessionService, 'default').mockResolvedValue({
          redirectUrl: `/ext/users/reset-password/${sessionId}/change-password`
        })
      })

      it('redirects to the URL returned by the service', async () => {
        const response = await server.inject(options)

        expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
        expect(response.headers.location).toEqual(`/ext/users/reset-password/${sessionId}/change-password`)
      })
    })
  })

  describe('/users/reset-password/{sessionId}/change-password', () => {
    let sessionId

    beforeEach(() => {
      sessionId = generateUUID()
    })

    describe('GET', () => {
      beforeEach(() => {
        options = {
          method: 'GET',
          url: `/users/reset-password/${sessionId}/change-password`
        }

        vi.spyOn(ViewChangePasswordService, 'default').mockResolvedValue({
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
        options = postRequestOptions(`/users/reset-password/${sessionId}/change-password`, {}, null)
      })

      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitChangePasswordService, 'default').mockResolvedValue({
            redirectUrl: '/signin'
          })
        })

        it('redirects to the sign in page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual('/signin')
        })
      })

      describe('when a request is invalid', () => {
        beforeEach(() => {
          vi.spyOn(SubmitChangePasswordService, 'default').mockResolvedValue({
            error: {
              errorList: [{ href: '#confirmPassword', text: 'Passwords must match' }]
            },
            pageTitle: 'Change your password'
          })
        })

        it('re-renders the page with an error message', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('There is a problem')
          expect(response.payload).toContain('Passwords must match')
        })
      })
    })
  })
})
