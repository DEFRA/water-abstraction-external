/**
 * Controller for /users/register endpoints
 *
 * @module RegisterController
 */

import InitiateCreatePasswordSessionService from '../../services/users/register/initiate-create-password-session.service.js'
import InitiateSessionService from '../../services/users/register/initiate-session.service.js'
import SubmitCreatePasswordService from '../../services/users/register/submit-create-password.service.js'
import SubmitEmailService from '../../services/users/register/submit-email.service.js'
import SubmitResendEmailService from '../../services/users/register/submit-resend-email.service.js'
import ViewCheckEmailService from '../../services/users/register/view-check-email.service.js'
import ViewCreatePasswordService from '../../services/users/register/view-create-password.service.js'
import ViewEmailService from '../../services/users/register/view-email.service.js'
import ViewRegisterService from '../../services/users/register/view-register.service.js'
import ViewResendCheckEmailService from '../../services/users/register/view-resend-check-email.service.js'
import ViewResendEmailService from '../../services/users/register/view-resend-email.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/users/register/${session.id}/email`)
}

export async function setupCreatePassword(request, h) {
  const {
    params: { resetGuid },
    yar
  } = request

  const pageData = await InitiateCreatePasswordSessionService(resetGuid, yar)

  return h.redirect(pageData.redirectUrl)
}

export async function submitCreatePassword(request, h) {
  const {
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitCreatePasswordService(sessionId, payload)

  if (pageData.error) {
    return h.view('users/register/create-password.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitEmail(request, h) {
  const {
    payload,
    params: { sessionId },
    yar
  } = request

  const pageData = await SubmitEmailService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view('users/register/email.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitResendEmail(request, h) {
  const { payload } = request

  const pageData = await SubmitResendEmailService(payload)

  if (pageData.error) {
    return h.view('users/register/resend-email.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewCheckEmail(request, h) {
  const { yar } = request

  const pageData = ViewCheckEmailService(yar)

  return h.view('users/register/check-email.njk', pageData)
}

export async function viewCreatePassword(request, h) {
  const {
    params: { sessionId }
  } = request

  const pageData = await ViewCreatePasswordService(sessionId)

  return h.view('users/register/create-password.njk', pageData)
}

export async function viewEmail(request, h) {
  const {
    params: { sessionId },
    yar
  } = request

  const pageData = await ViewEmailService(sessionId, yar)

  return h.view('users/register/email.njk', pageData)
}

export async function viewRegister(_request, h) {
  const pageData = ViewRegisterService()

  return h.view('users/register/view.njk', pageData)
}

export async function viewResendCheckEmail(_request, h) {
  const pageData = ViewResendCheckEmailService()

  return h.view('users/register/resend-check-email.njk', pageData)
}

export async function viewResendEmail(_request, h) {
  const pageData = ViewResendEmailService()

  return h.view('users/register/resend-email.njk', pageData)
}
