/**
 * Controller for /users/current-password endpoints
 *
 * @module UsersCurrentPasswordController
 */

import SubmitCurrentPasswordService from '../../services/users/submit-current-password.service.js'
import ViewCurrentPasswordService from '../../services/users/view-current-password.service.js'

export async function submitCurrentPassword(request, h) {
  const {
    auth,
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitCurrentPasswordService(sessionId, payload, auth)

  if (pageData.error) {
    return h.view('users/current-password.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewCurrentPassword(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewCurrentPasswordService(sessionId)

  return h.view('users/current-password.njk', pageData)
}
