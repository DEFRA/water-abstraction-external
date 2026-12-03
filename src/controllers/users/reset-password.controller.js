/**
 * Controller for /users/reset-password endpoints
 *
 * @module ResetPasswordController
 */

import SubmitResetPasswordService from '../../services/users/reset-password/submit-reset-password.service.js'
import ViewCheckEmailService from '../../services/users/reset-password/view-check-email.service.js'
import ViewResetPasswordService from '../../services/users/reset-password/view-reset-password.service.js'

export async function submitResetPassword(request, h) {
  const { payload } = request

  const pageData = await SubmitResetPasswordService(payload)

  if (pageData.error) {
    return h.view('users/reset-password/view.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewCheckEmail(_request, h) {
  const pageData = ViewCheckEmailService()

  return h.view('users/reset-password/check-email.njk', pageData)
}

export async function viewResetPassword(_request, h) {
  const pageData = ViewResetPasswordService()

  return h.view('users/reset-password/view.njk', pageData)
}
