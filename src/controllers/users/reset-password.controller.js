/**
 * Controller for /users/reset-password endpoints
 *
 * @module ResetPasswordController
 */

import SetupChangePasswordService from '../../services/users/reset-password/setup-change-password.service.js'
import SubmitChangePasswordService from '../../services/users/reset-password/submit-change-password.service.js'
import SubmitEmailService from '../../services/users/reset-password/submit-email.service.js'
import ViewChangePasswordService from '../../services/users/reset-password/view-change-password.service.js'
import ViewCheckEmailService from '../../services/users/reset-password/view-check-email.service.js'
import ViewEmailService from '../../services/users/reset-password/view-email.service.js'

export async function setupChangePassword(request, h) {
  const {
    params: { resetGuid },
    yar
  } = request

  const pageData = await SetupChangePasswordService(resetGuid, yar)

  return h.redirect(pageData.redirectUrl)
}

export async function submitChangePassword(request, h) {
  const {
    payload,
    params: { resetGuid },
    yar
  } = request

  const pageData = await SubmitChangePasswordService(resetGuid, payload, yar)

  if (pageData.error) {
    return h.view('users/reset-password/change-password.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitEmail(request, h) {
  const { payload } = request

  const pageData = await SubmitEmailService(payload)

  if (pageData.error) {
    return h.view('users/reset-password/email.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewChangePassword(request, h) {
  const {
    params: { resetGuid },
    yar
  } = request

  const pageData = await ViewChangePasswordService(resetGuid, yar)

  if (pageData.redirectUrl) {
    return h.redirect(pageData.redirectUrl)
  }

  return h.view('users/reset-password/change-password.njk', pageData)
}

export async function viewCheckEmail(_request, h) {
  const pageData = ViewCheckEmailService()

  return h.view('users/reset-password/check-email.njk', pageData)
}

export async function viewEmail(request, h) {
  const { yar } = request

  const pageData = ViewEmailService(yar)

  return h.view('users/reset-password/email.njk', pageData)
}
