/**
 * Controller for /users/change-password endpoints
 *
 * @module UsersChangePasswordController
 */

import InitiateSessionService from '../../services/users/change-password/initiate-session.service.js'
import SubmitCurrentPasswordService from '../../services/users/change-password/submit-current-password.service.js'
import ViewCurrentPasswordService from '../../services/users/change-password/view-current-password.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/users/change-password/${session.id}/current-password`)
}

export async function submitCurrentPassword(request, h) {
  const {
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitCurrentPasswordService(sessionId, payload)

  if (pageData.error) {
    return h.view('users/change-password/current-password.njk', pageData)
  }

  return h.redirect(`/ext/users/change-password/${sessionId}/new-password`)
}

export async function viewCurrentPassword(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewCurrentPasswordService(sessionId)

  return h.view('users/change-password/current-password.njk', pageData)
}
