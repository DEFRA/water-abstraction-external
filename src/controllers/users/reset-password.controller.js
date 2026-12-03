/**
 * Controller for /users/reset-password endpoints
 *
 * @module ResetPasswordController
 */

import SubmitChangePasswordService from '../../services/users/reset-password/submit-change-password.service.js'
import SubmitEmailService from '../../services/users/reset-password/submit-email.service.js'
import ViewChangePasswordService from '../../services/users/reset-password/view-change-password.service.js'
import ViewCheckEmailService from '../../services/users/reset-password/view-check-email.service.js'
import ViewEmailService from '../../services/users/reset-password/view-email.service.js'

export async function submitChangePassword(request, h) {
  const {
    payload,
    params: { resetGuid }
  } = request

  const pageData = await SubmitChangePasswordService(resetGuid, payload)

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
    params: { resetGuid }
  } = request

  const pageData = ViewChangePasswordService(resetGuid)

  return h.view('users/reset-password/change-password.njk', pageData)
}

export async function viewCheckEmail(_request, h) {
  const pageData = ViewCheckEmailService()

  return h.view('users/reset-password/check-email.njk', pageData)
}

export async function viewEmail(_request, h) {
  const pageData = ViewEmailService()

  return h.view('users/reset-password/email.njk', pageData)
}
