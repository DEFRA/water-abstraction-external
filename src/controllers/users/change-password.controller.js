/**
 * Controller for /users/change-password endpoints
 *
 * @module UsersChangePasswordController
 */

import SubmitCurrentPasswordService from '../../services/users/change-password/submit-current-password.service.js'
import ViewCurrentPasswordService from '../../services/users/change-password/view-current-password.service.js'

export async function submitCurrentPassword(request, h) {
  const { payload } = request

  const pageData = await SubmitCurrentPasswordService(payload)

  if (pageData.error) {
    return h.view('users/change-password/current-password.njk', pageData)
  }

  return h.redirect('/ext/users/change-password/new-password')
}

export async function viewCurrentPassword(_request, h) {
  const pageData = ViewCurrentPasswordService()

  return h.view('users/change-password/current-password.njk', pageData)
}
